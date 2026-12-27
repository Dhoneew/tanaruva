import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backendFetch } from "@/lib/api";
import {
  formatAngkaId,
  type UserProfile,
  type LiveProfileStats,
  type UserRole,
} from "@/lib/domain";
import { SESSION_COOKIE_NAME } from "@/proxy";

export interface BackendPublicUser {
  id: string;
  namaLengkap: string;
  inisial: string;
  email: string;
  authProvider: "local" | "google";
  role: UserRole;
  organisasi: string;
  kecamatanId: string | null;
  wilayah: string;
  whatsapp: string;
  kodeInstansi: string | null;
  statusVerifikasi: "Terverifikasi" | "Menunggu Validasi";
  onboardingSelesai: boolean;
  canManageKodeInstansi?: boolean;
  createdAt: string;
  stats?: LiveProfileStats;
}

export interface TanaruvaSession {
  isAuthenticated: true;
  userId: string;
  role: UserRole;
  onboardingSelesai: boolean;
  profile: UserProfile;
  sessionToken: string;
  accessToken: string;
}

const VALID_ROLES = new Set<UserRole>(["petani", "mitra_serap", "pemantau"]);

function mapBackendUserToProfile(user: BackendPublicUser): UserProfile {
  const stats: LiveProfileStats = user.stats ?? {
    jumlahLahan: 0,
    totalLuasLahanHa: 0,
    tawaranMasukMenunggu: 0,
    kesepakatanAktifDiterima: 0,
    kebutuhanAktifCount: 0,
    totalKesepakatanCount: 0,
    antreanVerifikasiCount: 0,
    unreadNotificationsCount: 0,
  };

  const badgeVerifikasi =
    user.role === "petani"
      ? user.statusVerifikasi === "Terverifikasi"
        ? "Petani Terverifikasi"
        : "Petani · Menunggu Validasi"
      : user.role === "mitra_serap"
      ? user.statusVerifikasi === "Terverifikasi"
        ? "Mitra Serap Terverifikasi"
        : "Mitra Serap · Menunggu Validasi"
      : user.statusVerifikasi === "Terverifikasi"
      ? "Pemantau DTPHP Terverifikasi"
      : "Pemantau · Menunggu Validasi";

  const ringkasanMetrik =
    user.role === "petani"
      ? `${user.organisasi || "Petani Mandiri"} · ${formatAngkaId(stats.totalLuasLahanHa)} ha`
      : user.role === "mitra_serap"
      ? `${stats.kebutuhanAktifCount} kebutuhan aktif · ${stats.totalKesepakatanCount} kesepakatan`
      : `${stats.antreanVerifikasiCount} laporan menunggu verifikasi PPL`;

  return {
    id: user.id,
    role: user.role,
    nama: user.namaLengkap,
    inisial: user.inisial,
    email: user.email,
    organisasi: user.organisasi || "-",
    kecamatanId: user.kecamatanId ?? undefined,
    wilayah: user.wilayah || "Kabupaten Malang",
    whatsapp: user.whatsapp || "-",
    badgeVerifikasi,
    statusVerifikasi: user.statusVerifikasi,
    ringkasanMetrik,
    kodeInstansi: user.kodeInstansi ?? undefined,
    canManageKodeInstansi: Boolean(user.canManageKodeInstansi),
    kesepakatanAktifDiterima: stats.kesepakatanAktifDiterima,
    stats,
  };
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "petani":
      return "/dasbor/petani";
    case "mitra_serap":
      return "/dasbor/mitra";
    case "pemantau":
      return "/dasbor/pemantau";
  }
}

/**
 * Data Access Layer (DAL) — di-memoize per request dengan React cache().
 * Memverifikasi JWT sesi pada cookie HttpOnly langsung ke backend_tanaruva (GET /api/auth/me).
 * Fail-closed: token tak sah, kedaluwarsa, atau tanpa tanda tangan valid otomatis ditolak.
 */
export const getSession = cache(async (): Promise<TanaruvaSession | null> => {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value?.trim();

  if (!rawToken || rawToken.split(".").length !== 3) {
    return null;
  }

  const res = await backendFetch<{ user: BackendPublicUser }>("/api/auth/me", {
    token: rawToken,
    noStore: true,
    timeoutMs: 12000,
  });

  if (!res.ok || !res.data?.user || !VALID_ROLES.has(res.data.user.role)) {
    return null;
  }

  const profile = mapBackendUserToProfile(res.data.user);

  return {
    isAuthenticated: true,
    userId: profile.id,
    role: profile.role,
    onboardingSelesai: res.data.user.onboardingSelesai,
    profile,
    sessionToken: rawToken,
    accessToken: rawToken,
  };
});

/**
 * Batas keamanan wajib untuk seluruh rute terautentikasi (/dasbor/*).
 * Jika sesi tidak sah, langsung alihkan ke /masuk.
 * Jika onboarding belum selesai, arahkan ke /onboarding-peran.
 */
export const verifySession = cache(async (): Promise<TanaruvaSession> => {
  const session = await getSession();
  if (!session) {
    redirect("/masuk");
  }
  if (!session.onboardingSelesai) {
    redirect(`/onboarding-peran?peran=${session.role}`);
  }
  return session;
});

/**
 * Penjaga RBAC per halaman/komponen server:
 * Memastikan peran pengguna termasuk dalam daftar peran yang diizinkan.
 * Jika peran tidak cocok, arahkan otomatis ke dasbor sesuai perannya sendiri.
 */
export async function requireRole(
  allowedRoles: readonly UserRole[]
): Promise<TanaruvaSession> {
  const session = await verifySession();
  if (!allowedRoles.includes(session.role)) {
    redirect(getRoleHomePath(session.role));
  }
  return session;
}
