import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { query, withTransaction } from "../config/db";
import { env } from "../config/env";
import type { UserRole } from "../types/express";
import { AppError } from "../utils/errors";
import {
  buildInisial,
  sanitizeUser,
  toNumber,
  type PublicUserDto,
  type UserDbRow,
  type UserLiveStatsDto,
} from "../utils/response";
import type {
  GoogleAuthBody,
  LoginBody,
  OnboardingBody,
  RegisterBody,
  RequestPemantauAccessBody,
  UpdateProfileBody,
} from "../validators/auth.validator";
import {
  notifyAllPemantauSafe,
  notifyPemantauMastersSafe,
} from "./notification.service";

export interface AuthResult {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: string;
  user: PublicUserDto;
}

function signAccessToken(user: {
  id: string;
  email: string;
  role: UserRole;
  namaLengkap: string;
}): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  };

  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      namaLengkap: user.namaLengkap,
    },
    env.JWT_SECRET,
    options
  );
}

function buildAuthResult(row: UserDbRow): AuthResult {
  const safeUser = sanitizeUser(row);
  const accessToken = signAccessToken({
    id: safeUser.id,
    email: safeUser.email,
    role: safeUser.role,
    namaLengkap: safeUser.namaLengkap,
  });

  return {
    accessToken,
    tokenType: "Bearer",
    expiresIn: env.JWT_EXPIRES_IN,
    user: safeUser,
  };
}

export async function registerUser(input: RegisterBody): Promise<AuthResult> {
  const existing = await query<{ id: string }>(
    "SELECT id FROM users WHERE email = $1",
    [input.email]
  );

  if (existing.rowCount && existing.rowCount > 0) {
    throw new AppError(
      409,
      "EMAIL_ALREADY_REGISTERED",
      "Alamat email tersebut sudah terdaftar. Silakan masuk menggunakan akun Anda."
    );
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const inisial = buildInisial(input.namaLengkap);
  // Peran 'pemantau' HANYA boleh diberikan setelah verifikasi kode instansi resmi di onboarding
  const role: UserRole =
    input.peranAwal === "mitra_serap" ? "mitra_serap" : "petani";

  const inserted = await query<UserDbRow>(
    `INSERT INTO users (
       nama_lengkap, inisial, email, password_hash, auth_provider, role,
       status_verifikasi, onboarding_selesai
     )
     VALUES ($1, $2, $3, $4, 'local', $5, 'Menunggu Validasi', FALSE)
     RETURNING *`,
    [input.namaLengkap, inisial, input.email, passwordHash, role]
  );

  const userRow = inserted.rows[0];
  if (!userRow) {
    throw new Error("Gagal menyimpan akun pengguna baru.");
  }

  return buildAuthResult(userRow);
}

export async function loginWithEmail(input: LoginBody): Promise<AuthResult> {
  const result = await query<UserDbRow>(
    "SELECT * FROM users WHERE email = $1 AND is_active = TRUE",
    [input.email]
  );

  const userRow = result.rows[0];
  if (!userRow || !userRow.password_hash) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Email atau kata sandi tidak sesuai."
    );
  }

  const isPasswordMatch = await bcrypt.compare(input.password, userRow.password_hash);
  if (!isPasswordMatch) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Email atau kata sandi tidak sesuai."
    );
  }

  return buildAuthResult(userRow);
}

interface GoogleTokenInfoResponse {
  aud?: string;
  iss?: string;
  sub?: string;
  email?: string;
  email_verified?: string | boolean;
  name?: string;
  exp?: string;
}

/**
 * Verifikasi idToken Google OAuth 2.0 sungguhan ke Google TokenInfo endpoint.
 * Fail-closed bila GOOGLE_CLIENT_ID belum dikonfigurasi atau token tidak sah.
 */
export async function authenticateWithGoogle(input: GoogleAuthBody): Promise<AuthResult> {
  if (!env.isGoogleOAuthConfigured) {
    throw new AppError(
      503,
      "GOOGLE_OAUTH_NOT_CONFIGURED",
      "Autentikasi Google belum diaktifkan pada server ini. Silakan masuk atau daftar menggunakan email dan kata sandi."
    );
  }

  let tokenInfo: GoogleTokenInfoResponse | null = null;
  try {
    let verifyRes: Response | null = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        verifyRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(input.idToken)}`,
          { signal: AbortSignal.timeout(9000) }
        );
        break;
      } catch (fetchErr) {
        if (attempt === 2) throw fetchErr;
      }
    }
    if (verifyRes?.ok) {
      tokenInfo = (await verifyRes.json()) as GoogleTokenInfoResponse;
    }
  } catch {
    throw new AppError(
      503,
      "GOOGLE_VERIFY_UNAVAILABLE",
      "Layanan verifikasi Google sedang tidak terjangkau. Coba beberapa saat lagi."
    );
  }

  const validIssuer =
    tokenInfo?.iss === "accounts.google.com" ||
    tokenInfo?.iss === "https://accounts.google.com";
  const emailVerified =
    tokenInfo?.email_verified === true || tokenInfo?.email_verified === "true";
  const expSec = Number(tokenInfo?.exp ?? 0);
  const notExpired = expSec > Math.floor(Date.now() / 1000);

  if (
    !tokenInfo ||
    !validIssuer ||
    !emailVerified ||
    !notExpired ||
    tokenInfo.aud !== env.GOOGLE_CLIENT_ID ||
    !tokenInfo.sub ||
    !tokenInfo.email
  ) {
    throw new AppError(
      401,
      "INVALID_GOOGLE_TOKEN",
      "Token autentikasi Google tidak valid atau sudah kedaluwarsa."
    );
  }

  const verifiedEmail = tokenInfo.email.toLowerCase();
  const verifiedSub = tokenInfo.sub;
  const verifiedName = (tokenInfo.name ?? verifiedEmail.split("@")[0] ?? "Pengguna Tanaruva")
    .trim()
    .slice(0, 80);

  const existing = await query<UserDbRow>(
    "SELECT * FROM users WHERE (google_sub = $1 OR email = $2) AND is_active = TRUE LIMIT 1",
    [verifiedSub, verifiedEmail]
  );

  const found = existing.rows[0];
  if (found) {
    if (!found.google_sub) {
      const updated = await query<UserDbRow>(
        `UPDATE users
         SET google_sub = $1, auth_provider = 'google'
         WHERE id = $2
         RETURNING *`,
        [verifiedSub, found.id]
      );
      if (updated.rows[0]) {
        return buildAuthResult(updated.rows[0]);
      }
    }
    return buildAuthResult(found);
  }

  const inisial = buildInisial(verifiedName);
  // Peran 'pemantau' HANYA boleh diberikan setelah verifikasi kode instansi resmi di onboarding
  const role: UserRole =
    input.peranAwal === "mitra_serap" ? "mitra_serap" : "petani";

  const inserted = await query<UserDbRow>(
    `INSERT INTO users (
       nama_lengkap, inisial, email, password_hash, auth_provider, google_sub,
       role, status_verifikasi, onboarding_selesai
     )
     VALUES ($1, $2, $3, NULL, 'google', $4, $5, 'Menunggu Validasi', FALSE)
     RETURNING *`,
    [verifiedName, inisial, verifiedEmail, verifiedSub, role]
  );

  const created = inserted.rows[0];
  if (!created) {
    throw new Error("Gagal membuat akun melalui Google.");
  }

  return buildAuthResult(created);
}

/**
 * Validasi kode instansi resmi Pemantau terhadap tabel kode_instansi_pemantau di PostgreSQL.
 */
export async function verifyKodeInstansiPemantau(kode: string) {
  const normalized = kode.trim().toUpperCase();
  const res = await query<{
    kode: string;
    instansi: string;
    kuota_maks: number;
    terpakai: number;
    is_active: boolean;
  }>(
    `SELECT kode, instansi, kuota_maks, terpakai, is_active
     FROM kode_instansi_pemantau
     WHERE kode = $1`,
    [normalized]
  );

  const row = res.rows[0];
  if (!row || !row.is_active) {
    throw new AppError(
      400,
      "INVALID_KODE_INSTANSI",
      "Kode akses instansi tidak terdaftar atau sudah dinonaktifkan oleh admin DTPHP."
    );
  }

  const sisaKuota = Math.max(0, row.kuota_maks - row.terpakai);
  if (sisaKuota <= 0) {
    throw new AppError(
      409,
      "KODE_INSTANSI_EXHAUSTED",
      "Kuota aktivasi untuk kode instansi tersebut sudah habis. Hubungi admin DTPHP Kabupaten Malang."
    );
  }

  return {
    valid: true,
    kode: row.kode,
    instansi: row.instansi,
    sisaKuota,
  };
}

/**
 * Mengirim permohonan kode akses Pemantau secara live ke lonceng notifikasi Pemantau Utama.
 */
export async function requestPemantauAccess(
  userId: string,
  input: RequestPemantauAccessBody
) {
  const res = await query<{
    nama_lengkap: string;
    email: string;
    onboarding_selesai: boolean;
  }>(
    "SELECT nama_lengkap, email, onboarding_selesai FROM users WHERE id = $1 AND is_active = TRUE",
    [userId]
  );

  const user = res.rows[0];
  if (!user) {
    throw new AppError(404, "USER_NOT_FOUND", "Akun pengguna tidak ditemukan.");
  }
  if (user.onboarding_selesai) {
    throw new AppError(
      409,
      "ONBOARDING_ALREADY_COMPLETED",
      "Akun Anda sudah menyelesaikan onboarding."
    );
  }

  const unitInfo = input.organisasi?.trim() || "Unit/BPP belum diisi";
  const wilayahInfo = input.wilayah?.trim() || "Kabupaten Malang";
  const waInfo = input.whatsapp?.trim() ? ` · WA ${input.whatsapp.trim()}` : "";

  const notifiedCount = await notifyPemantauMastersSafe({
    kategori: "verifikasi",
    badge: "Permintaan Kode PPL",
    badgeTone: "waspada",
    judul: `Pengajuan Kode Akses Pemantau: ${user.nama_lengkap}`,
    deskripsi: `${user.nama_lengkap} (${user.email}${waInfo}) dari ${unitInfo} (${wilayahInfo}) mengajukan kode instansi Pemantau. Terbitkan & bagikan kode melalui Kelola Kode Instansi.`,
    primaryLabel: "Kelola Kode Instansi",
    primaryHref: "/dasbor/pemantau/verifikasi",
  });

  return {
    requested: true,
    notifiedCount,
  };
}

async function computeLiveUserStats(
  userId: string,
  role: UserRole
): Promise<UserLiveStatsDto> {
  const [notifRes, roleStats] = await Promise.all([
    query<{ unread: string }>(
      "SELECT COUNT(*) AS unread FROM notifications WHERE user_id = $1 AND is_read = FALSE",
      [userId]
    ),
    role === "petani"
      ? Promise.all([
          query<{ cnt: string; total_luas: string }>(
            "SELECT COUNT(*) AS cnt, COALESCE(SUM(luas_ha), 0) AS total_luas FROM lahan WHERE user_id = $1",
            [userId]
          ),
          query<{ menunggu: string; diterima: string }>(
            `SELECT
               COUNT(*) FILTER (WHERE status = 'menunggu') AS menunggu,
               COUNT(*) FILTER (WHERE status = 'diterima') AS diterima
             FROM penawaran_mitra
             WHERE petani_id = $1`,
            [userId]
          ),
        ]).then(([l, t]) => ({
          jumlahLahan: Number(l.rows[0]?.cnt ?? 0),
          totalLuasLahanHa: toNumber(l.rows[0]?.total_luas),
          tawaranMasukMenunggu: Number(t.rows[0]?.menunggu ?? 0),
          kesepakatanAktifDiterima: Number(t.rows[0]?.diterima ?? 0),
          kebutuhanAktifCount: 0,
          totalKesepakatanCount: 0,
          antreanVerifikasiCount: 0,
        }))
      : role === "mitra_serap"
      ? Promise.all([
          query<{ aktif: string }>(
            "SELECT COUNT(*) AS aktif FROM kebutuhan_serap WHERE mitra_id = $1 AND status = 'aktif'",
            [userId]
          ),
          query<{ diterima: string; total: string }>(
            `SELECT
               COUNT(*) FILTER (WHERE status = 'diterima') AS diterima,
               COUNT(*) AS total
             FROM penawaran_mitra
             WHERE mitra_id = $1`,
            [userId]
          ),
        ]).then(([k, d]) => ({
          jumlahLahan: 0,
          totalLuasLahanHa: 0,
          tawaranMasukMenunggu: 0,
          kesepakatanAktifDiterima: Number(d.rows[0]?.diterima ?? 0),
          kebutuhanAktifCount: Number(k.rows[0]?.aktif ?? 0),
          totalKesepakatanCount: Number(d.rows[0]?.total ?? 0),
          antreanVerifikasiCount: 0,
        }))
      : Promise.all([
          query<{ cnt: string }>("SELECT COUNT(*) AS cnt FROM lahan WHERE status_verifikasi = 'menunggu'"),
          query<{ cnt: string }>("SELECT COUNT(*) AS cnt FROM rencana_tanam WHERE status_verifikasi = 'menunggu'"),
          query<{ cnt: string }>("SELECT COUNT(*) AS cnt FROM laporan_hama WHERE status_verifikasi = 'menunggu'"),
          query<{ cnt: string }>(
            "SELECT COUNT(*) AS cnt FROM users WHERE role = 'mitra_serap' AND status_verifikasi = 'Menunggu Validasi' AND onboarding_selesai = TRUE AND is_active = TRUE"
          ),
        ]).then(([l, rt, lh, m]) => ({
          jumlahLahan: 0,
          totalLuasLahanHa: 0,
          tawaranMasukMenunggu: 0,
          kesepakatanAktifDiterima: 0,
          kebutuhanAktifCount: 0,
          totalKesepakatanCount: 0,
          antreanVerifikasiCount:
            Number(l.rows[0]?.cnt ?? 0) +
            Number(rt.rows[0]?.cnt ?? 0) +
            Number(lh.rows[0]?.cnt ?? 0) +
            Number(m.rows[0]?.cnt ?? 0),
        })),
  ]);

  return {
    ...roleStats,
    unreadNotificationsCount: Number(notifRes.rows[0]?.unread ?? 0),
  };
}

export async function getCurrentUserProfile(userId: string): Promise<PublicUserDto> {
  const result = await query<UserDbRow>(
    "SELECT * FROM users WHERE id = $1 AND is_active = TRUE",
    [userId]
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "USER_NOT_FOUND", "Profil pengguna tidak ditemukan.");
  }

  const safe = sanitizeUser(row);
  const stats = await computeLiveUserStats(safe.id, safe.role);
  return { ...safe, stats };
}

export async function completeUserOnboarding(
  userId: string,
  input: OnboardingBody
): Promise<AuthResult> {
  const authResult = await withTransaction(async (client) => {
    const kecResult = await client.query<{ id: string; nama: string }>(
      "SELECT id, nama FROM kecamatan WHERE id = $1",
      [input.kecamatanId]
    );
    const kecamatan = kecResult.rows[0];
    if (!kecamatan) {
      throw new AppError(
        400,
        "KECAMATAN_NOT_FOUND",
        `Kecamatan "${input.kecamatanId}" tidak ditemukan di Kabupaten Malang.`
      );
    }

    const currentRes = await client.query<{
      kode_instansi: string | null;
      onboarding_selesai: boolean;
    }>(
      "SELECT kode_instansi, onboarding_selesai FROM users WHERE id = $1 AND is_active = TRUE FOR UPDATE",
      [userId]
    );
    const currentUser = currentRes.rows[0];
    if (!currentUser) {
      throw new AppError(404, "USER_NOT_FOUND", "Akun pengguna tidak ditemukan.");
    }
    if (currentUser.onboarding_selesai) {
      throw new AppError(
        409,
        "ONBOARDING_ALREADY_COMPLETED",
        "Peran akun Anda sudah terkunci permanen setelah onboarding selesai. Ubah data profil melalui menu Profil di dasbor."
      );
    }

    let verifiedKodeInstansi: string | null = null;
    let statusVerifikasi: "Terverifikasi" | "Menunggu Validasi" = "Menunggu Validasi";

    if (input.peran === "pemantau") {
      const normalizedKode = (input.kodeInstansi ?? "").trim().toUpperCase();
      const kodeRes = await client.query<{
        kode: string;
        kuota_maks: number;
        terpakai: number;
        is_active: boolean;
      }>(
        `SELECT kode, kuota_maks, terpakai, is_active
         FROM kode_instansi_pemantau
         WHERE kode = $1
         FOR UPDATE`,
        [normalizedKode]
      );

      const kodeRow = kodeRes.rows[0];
      if (!kodeRow || !kodeRow.is_active) {
        throw new AppError(
          400,
          "INVALID_KODE_INSTANSI",
          "Kode akses instansi tidak terdaftar di database DTPHP Kabupaten Malang."
        );
      }

      const alreadyUsedBySelf = currentUser.kode_instansi === kodeRow.kode;
      if (!alreadyUsedBySelf && kodeRow.terpakai >= kodeRow.kuota_maks) {
        throw new AppError(
          409,
          "KODE_INSTANSI_EXHAUSTED",
          "Kuota aktivasi kode instansi tersebut sudah penuh."
        );
      }

      if (!alreadyUsedBySelf) {
        await client.query(
          "UPDATE kode_instansi_pemantau SET terpakai = terpakai + 1 WHERE kode = $1",
          [kodeRow.kode]
        );
      }

      verifiedKodeInstansi = kodeRow.kode;
      statusVerifikasi = "Terverifikasi";
    }

    const wilayah = input.wilayah ?? `Kec. ${kecamatan.nama}, Kab. Malang`;

    const updated = await client.query<UserDbRow>(
      `UPDATE users
       SET role = $1,
           nama_lengkap = COALESCE($2, nama_lengkap),
           inisial = COALESCE($3, inisial),
           organisasi = $4,
           kecamatan_id = $5,
           wilayah = $6,
           whatsapp = $7,
           kode_instansi = $8,
           status_verifikasi = $9,
           onboarding_selesai = TRUE
       WHERE id = $10 AND is_active = TRUE
       RETURNING *`,
      [
        input.peran,
        input.namaLengkap ?? null,
        input.namaLengkap ? buildInisial(input.namaLengkap) : null,
        input.organisasi,
        kecamatan.id,
        wilayah,
        input.whatsapp,
        verifiedKodeInstansi,
        statusVerifikasi,
        userId,
      ]
    );

    const row = updated.rows[0];
    if (!row) {
      throw new AppError(404, "USER_NOT_FOUND", "Akun pengguna tidak ditemukan.");
    }

    return buildAuthResult(row);
  });

  if (input.peran === "mitra_serap") {
    void notifyAllPemantauSafe({
      kategori: "verifikasi",
      badge: "Mitra Baru",
      badgeTone: "waspada",
      judul: `Verifikasi Akun Mitra: ${authResult.user.namaLengkap}`,
      deskripsi: `${authResult.user.organisasi} (${authResult.user.wilayah}) mengajukan aktivasi sebagai Mitra Serap terverifikasi.`,
      primaryLabel: "Buka Verifikasi",
      primaryHref: "/dasbor/pemantau/verifikasi",
    });
  }

  return authResult;
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileBody
): Promise<PublicUserDto> {
  if (input.kecamatanId) {
    const kec = await query<{ id: string }>(
      "SELECT id FROM kecamatan WHERE id = $1",
      [input.kecamatanId]
    );
    if (kec.rowCount === 0) {
      throw new AppError(400, "KECAMATAN_NOT_FOUND", "Kecamatan yang dipilih tidak ditemukan.");
    }
  }

  const updated = await query<UserDbRow>(
    `UPDATE users
     SET nama_lengkap = COALESCE($1, nama_lengkap),
         inisial = COALESCE($2, inisial),
         organisasi = COALESCE($3, organisasi),
         kecamatan_id = COALESCE($4, kecamatan_id),
         wilayah = COALESCE($5, wilayah),
         whatsapp = COALESCE($6, whatsapp)
     WHERE id = $7 AND is_active = TRUE
     RETURNING *`,
    [
      input.namaLengkap ?? null,
      input.namaLengkap ? buildInisial(input.namaLengkap) : null,
      input.organisasi ?? null,
      input.kecamatanId ?? null,
      input.wilayah ?? null,
      input.whatsapp ?? null,
      userId,
    ]
  );

  const row = updated.rows[0];
  if (!row) {
    throw new AppError(404, "USER_NOT_FOUND", "Akun pengguna tidak ditemukan.");
  }

  return sanitizeUser(row);
}

/**
 * Aturan bisnis Overlay 20:
 * Penghapusan akun ditolak bila masih ada kesepakatan berstatus 'diterima'
 * agar stok petani tidak terkunci sepihak.
 */
export async function deleteUserAccount(userId: string): Promise<{ deleted: true }> {
  return withTransaction(async (client) => {
    const activeDeals = await client.query<{ total: string }>(
      `SELECT COUNT(*) AS total
       FROM penawaran_mitra
       WHERE (mitra_id = $1 OR petani_id = $1)
         AND status = 'diterima'`,
      [userId]
    );

    const count = Number(activeDeals.rows[0]?.total ?? 0);
    if (count > 0) {
      throw new AppError(
        409,
        "ACTIVE_AGREEMENT_BLOCK",
        `Penghapusan akun ditolak karena masih terdapat ${count} kesepakatan berstatus Diterima. Selesaikan serah terima atau batalkan beralasan terlebih dahulu.`,
        { kesepakatanAktifDiterima: count }
      );
    }

    const result = await client.query(
      "UPDATE users SET is_active = FALSE WHERE id = $1 AND is_active = TRUE RETURNING id",
      [userId]
    );

    if (result.rowCount === 0) {
      throw new AppError(404, "USER_NOT_FOUND", "Akun pengguna tidak ditemukan.");
    }

    return { deleted: true };
  });
}
