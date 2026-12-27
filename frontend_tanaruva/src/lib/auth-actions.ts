"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { backendFetch } from "@/lib/api";
import { getRoleHomePath, type BackendPublicUser } from "@/lib/dal";
import type { UserRole } from "@/lib/domain";
import { KECAMATAN_MALANG_33 } from "@/lib/public-data";
import {
  kodeInstansiRegex,
  loginSchema,
  registerSchema,
  userRoleSchema,
} from "@/lib/schemas";
import { SESSION_COOKIE_NAME } from "@/proxy";

export interface AuthFormState {
  status: "idle" | "error" | "success";
  formError?: string;
  fieldErrors?: Record<string, string>;
}

interface BackendAuthPayload {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: string;
  user: BackendPublicUser;
}

const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

function getSafeNextPath(rawNext: string | null, role: UserRole): string {
  const fallback = getRoleHomePath(role);
  if (!rawNext || !rawNext.startsWith("/dasbor/")) {
    return fallback;
  }

  if (role === "petani" && rawNext.startsWith("/dasbor/petani")) return rawNext;
  if (role === "mitra_serap" && rawNext.startsWith("/dasbor/mitra")) return rawNext;
  if (role === "pemantau" && rawNext.startsWith("/dasbor/pemantau")) return rawNext;

  return fallback;
}

function resolveKecamatanId(rawWilayah: string, role: UserRole): string {
  const lower = rawWilayah.toLowerCase();
  const matched = KECAMATAN_MALANG_33.find(
    (k) => lower.includes(k.nama.toLowerCase()) || lower.includes(k.id)
  );
  if (matched) return matched.id;
  return role === "pemantau" || role === "mitra_serap" ? "kepanjen" : "pujon";
}

/**
 * Masuk dengan email & kata sandi — memverifikasi kredensial bcrypt ke backend Express
 * dan menyimpan JWT di cookie HttpOnly (React 19 useActionState).
 */
export async function loginWithEmailAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextParam = String(formData.get("next") ?? "").trim() || null;

  const parsed = loginSchema.safeParse({ email, password });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      status: "error",
      formError: "Periksa kembali alamat email dan kata sandi Anda.",
      fieldErrors,
    };
  }

  const res = await backendFetch<BackendAuthPayload>("/api/auth/login", {
    method: "POST",
    body: parsed.data,
  });

  if (!res.ok) {
    return {
      status: "error",
      formError: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    res.data.accessToken,
    SESSION_COOKIE_OPTIONS
  );
  revalidatePath("/", "layout");

  if (!res.data.user.onboardingSelesai) {
    const query = new URLSearchParams();
    query.set("nama", res.data.user.namaLengkap);
    redirect(`/onboarding-peran?${query.toString()}`);
  }

  redirect(getSafeNextPath(nextParam, res.data.user.role));
}

/**
 * Daftar akun baru — menyimpan akun dengan hash bcrypt di PostgreSQL melalui backend Express,
 * lalu mengarahkan ke /onboarding-peran.
 */
export async function registerAccountAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const namaLengkap = String(formData.get("namaLengkap") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const setujuPrivasi = formData.get("setujuPrivasi") === "on";
  const peranAwal = String(formData.get("peranAwal") ?? "").trim();

  const parsed = registerSchema.safeParse({
    namaLengkap,
    email,
    password,
    setujuPrivasi,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      status: "error",
      formError: "Lengkapi seluruh data pendaftaran terlebih dahulu.",
      fieldErrors,
    };
  }

  const validPeranAwal =
    peranAwal === "petani" ||
    peranAwal === "mitra_serap" ||
    peranAwal === "pemantau"
      ? peranAwal
      : undefined;

  const res = await backendFetch<BackendAuthPayload>("/api/auth/register", {
    method: "POST",
    body: {
      ...parsed.data,
      ...(validPeranAwal ? { peranAwal: validPeranAwal } : {}),
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      formError: res.message,
      fieldErrors:
        res.code === "EMAIL_ALREADY_REGISTERED"
          ? { email: res.message }
          : res.fieldErrors,
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    res.data.accessToken,
    SESSION_COOKIE_OPTIONS
  );
  revalidatePath("/", "layout");

  const query = new URLSearchParams();
  query.set("nama", res.data.user.namaLengkap);
  if (validPeranAwal) {
    query.set("peran", validPeranAwal);
  }

  redirect(`/onboarding-peran?${query.toString()}`);
}

/**
 * Autentikasi Google OAuth 2.0 sungguhan — mengirim idToken resmi dari Google Identity Services
 * ke POST /api/auth/google untuk diverifikasi server terhadap GOOGLE_CLIENT_ID.
 */
export async function googleIdTokenAuthAction(params: {
  idToken: string;
  mode: "masuk" | "daftar";
  peranAwal?: string;
  nextPath?: string;
}): Promise<{ ok: false; message: string } | never> {
  const token = params.idToken.trim();
  if (token.length < 20) {
    return { ok: false, message: "Token Google tidak valid." };
  }

  const validPeranAwal =
    params.peranAwal === "petani" ||
    params.peranAwal === "mitra_serap" ||
    params.peranAwal === "pemantau"
      ? params.peranAwal
      : undefined;

  const res = await backendFetch<BackendAuthPayload>("/api/auth/google", {
    method: "POST",
    body: {
      idToken: token,
      ...(validPeranAwal ? { peranAwal: validPeranAwal } : {}),
    },
    timeoutMs: 8000,
  });

  if (!res.ok) {
    return { ok: false, message: res.message };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    res.data.accessToken,
    SESSION_COOKIE_OPTIONS
  );
  revalidatePath("/", "layout");

  if (!res.data.user.onboardingSelesai) {
    const query = new URLSearchParams();
    query.set("nama", res.data.user.namaLengkap);
    if (validPeranAwal) {
      query.set("peran", validPeranAwal);
    }
    redirect(`/onboarding-peran?${query.toString()}`);
  }

  redirect(getSafeNextPath(params.nextPath ?? null, res.data.user.role));
}

/**
 * Verifikasi live kode instansi resmi Pemantau terhadap tabel kode_instansi_pemantau di PostgreSQL.
 */
export async function verifyKodeInstansiAction(kode: string): Promise<{
  valid: boolean;
  message: string;
  instansi?: string;
  sisaKuota?: number;
}> {
  const normalized = kode.trim().toUpperCase();
  if (!kodeInstansiRegex.test(normalized)) {
    return {
      valid: false,
      message: "Format kode harus MLG-DTPHP-YYYY-XXXX.",
    };
  }

  const res = await backendFetch<{
    valid: boolean;
    kode: string;
    instansi: string;
    sisaKuota: number;
  }>(`/api/auth/verify-kode-instansi?kode=${encodeURIComponent(normalized)}`);

  if (!res.ok) {
    return {
      valid: false,
      message: res.message,
    };
  }

  return {
    valid: true,
    instansi: res.data.instansi,
    sisaKuota: res.data.sisaKuota,
    message: `Kode valid: ${res.data.instansi}, sisa kuota aktivasi ${res.data.sisaKuota} akun.`,
  };
}

/**
 * Mengirim permohonan kode akses Pemantau secara live ke lonceng notifikasi Pemantau Utama.
 */
export async function ajukanAksesPemantauAction(input: {
  organisasi?: string;
  wilayah?: string;
  whatsapp?: string;
}): Promise<{ ok: boolean; title: string; message: string }> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value?.trim();

  if (!rawToken) {
    return {
      ok: false,
      title: "Sesi Belum Aktif",
      message: "Silakan daftar atau masuk terlebih dahulu untuk mengajukan akses Pemantau.",
    };
  }

  const res = await backendFetch<{ requested: boolean; notifiedCount: number }>(
    "/api/auth/request-pemantau-access",
    {
      method: "POST",
      token: rawToken,
      body: {
        ...(input.organisasi?.trim()
          ? { organisasi: input.organisasi.trim() }
          : {}),
        ...(input.wilayah?.trim() ? { wilayah: input.wilayah.trim() } : {}),
        ...(input.whatsapp?.trim() ? { whatsapp: input.whatsapp.trim() } : {}),
      },
    }
  );

  if (!res.ok) {
    return {
      ok: false,
      title: "Gagal Mengirim Permohonan",
      message: res.message,
    };
  }

  return {
    ok: true,
    title: "Permohonan Kode Akses Terkirim",
    message:
      "Notifikasi permohonan Anda telah dikirim langsung ke akun Pemantau Utama DTPHP Kabupaten Malang. Setelah menerima kode resmi, masukkan di kolom kode instansi lalu klik Verifikasi.",
  };
}

const onboardingProfileSchema = z
  .object({
    peran: userRoleSchema,
    namaLengkap: z
      .string()
      .trim()
      .min(3, "Nama lengkap atau nama usaha minimal 3 karakter."),
    wilayah: z.string().trim().min(2, "Pilih wilayah atau kecamatan Anda."),
    whatsapp: z
      .string()
      .trim()
      .min(9, "Masukkan nomor WhatsApp aktif yang valid."),
    organisasi: z.string().trim().optional(),
    kodeInstansi: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.peran === "pemantau") {
      if (!data.kodeInstansi || !kodeInstansiRegex.test(data.kodeInstansi)) {
        ctx.addIssue({
          code: "custom",
          path: ["kodeInstansi"],
          message:
            "Kode akses instansi wajib berformat MLG-DTPHP-YYYY-XXXX dan terdaftar di DTPHP.",
        });
      }
    }
  });

/**
 * Penyelesaian Onboarding 3-langkah -> memanggil PATCH /api/auth/onboarding di backend Express,
 * memverifikasi kode instansi di DB (khusus pemantau), merotasi JWT di cookie HttpOnly,
 * lalu mengarahkan ke dasbor yang sesuai.
 */
export async function completeOnboardingAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const payload = {
    peran: String(formData.get("peran") ?? "petani"),
    namaLengkap: String(formData.get("namaLengkap") ?? "").trim(),
    wilayah: String(formData.get("wilayah") ?? "").trim(),
    whatsapp: String(formData.get("whatsapp") ?? "").trim(),
    organisasi: String(formData.get("organisasi") ?? "").trim(),
    kodeInstansi: String(formData.get("kodeInstansi") ?? "")
      .trim()
      .toUpperCase(),
  };

  const parsed = onboardingProfileSchema.safeParse(payload);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      status: "error",
      formError:
        "Beberapa kolom profil masih perlu dilengkapi sebelum masuk dasbor.",
      fieldErrors,
    };
  }

  const cookieStore = await cookies();
  const currentToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!currentToken) {
    return {
      status: "error",
      formError:
        "Sesi pendaftaran tidak ditemukan. Silakan masuk atau daftar ulang terlebih dahulu.",
    };
  }

  const kecamatanId = resolveKecamatanId(
    parsed.data.wilayah,
    parsed.data.peran
  );
  const organisasi =
    parsed.data.organisasi && parsed.data.organisasi.length >= 3
      ? parsed.data.organisasi
      : parsed.data.namaLengkap;

  const res = await backendFetch<BackendAuthPayload>("/api/auth/onboarding", {
    method: "PATCH",
    token: currentToken,
    body: {
      peran: parsed.data.peran,
      namaLengkap: parsed.data.namaLengkap,
      organisasi,
      kecamatanId,
      wilayah: parsed.data.wilayah,
      whatsapp: parsed.data.whatsapp,
      ...(parsed.data.peran === "pemantau" && parsed.data.kodeInstansi
        ? { kodeInstansi: parsed.data.kodeInstansi }
        : {}),
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      formError: res.message,
      fieldErrors:
        res.code === "INVALID_KODE_INSTANSI" ||
        res.code === "KODE_INSTANSI_EXHAUSTED"
          ? { kodeInstansi: res.message }
          : res.fieldErrors,
    };
  }

  cookieStore.set(
    SESSION_COOKIE_NAME,
    res.data.accessToken,
    SESSION_COOKIE_OPTIONS
  );
  revalidatePath("/", "layout");

  redirect(getRoleHomePath(res.data.user.role));
}

/**
 * Keluar dari akun (dijalankan setelah konfirmasi di ConfirmationModal Overlay 21).
 */
export async function logoutAccountAction(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await backendFetch("/api/auth/logout", {
      method: "POST",
      token,
      timeoutMs: 2000,
    });
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
  revalidatePath("/", "layout");
  redirect("/masuk");
}
