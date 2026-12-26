"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getRoleHomePath } from "@/lib/dal";
import type { UserRole } from "@/lib/mock-data";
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

const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

function inferRoleFromEmail(email: string): UserRole {
  const lower = email.toLowerCase();
  if (lower.includes("dtphp") || lower.includes("pemantau") || lower.includes("hendra")) {
    return "pemantau";
  }
  if (lower.includes("mitra") || lower.includes("pengadaan") || lower.includes("sejahtera")) {
    return "mitra_serap";
  }
  return "petani";
}

function getSafeNextPath(rawNext: string | null, role: UserRole): string {
  const fallback = getRoleHomePath(role);
  if (!rawNext || !rawNext.startsWith("/dasbor/")) {
    return fallback;
  }

  // Pastikan pengalihan tidak menabrak batas RBAC peran lain
  if (role === "petani" && rawNext.startsWith("/dasbor/petani")) return rawNext;
  if (role === "mitra_serap" && rawNext.startsWith("/dasbor/mitra")) return rawNext;
  if (role === "pemantau" && rawNext.startsWith("/dasbor/pemantau")) return rawNext;

  return fallback;
}

/**
 * Masuk dengan email & kata sandi — dipakai bersama React 19 useActionState.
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

  const role = inferRoleFromEmail(parsed.data.email);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, `demo:${role}`, SESSION_COOKIE_OPTIONS);
  revalidatePath("/", "layout");

  redirect(getSafeNextPath(nextParam, role));
}

/**
 * Daftar akun baru — memvalidasi input Zod 4 lalu mengarahkan ke /onboarding-peran.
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

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "demo:petani", SESSION_COOKIE_OPTIONS);
  revalidatePath("/", "layout");

  const query = new URLSearchParams();
  query.set("nama", parsed.data.namaLengkap);
  if (peranAwal === "petani" || peranAwal === "mitra_serap" || peranAwal === "pemantau") {
    query.set("peran", peranAwal);
  }

  redirect(`/onboarding-peran?${query.toString()}`);
}

/**
 * Masuk atau Daftar dengan Google (simulasi alur OAuth dengan cookie HttpOnly).
 */
export async function googleAuthAction(formData: FormData): Promise<void> {
  const mode = String(formData.get("mode") ?? "masuk");
  const peranAwal = String(formData.get("peranAwal") ?? "").trim();
  const nextParam = String(formData.get("next") ?? "").trim() || null;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "demo:petani", SESSION_COOKIE_OPTIONS);
  revalidatePath("/", "layout");

  if (mode === "daftar") {
    const query = new URLSearchParams();
    if (peranAwal === "petani" || peranAwal === "mitra_serap" || peranAwal === "pemantau") {
      query.set("peran", peranAwal);
    }
    const qs = query.toString();
    redirect(qs ? `/onboarding-peran?${qs}` : "/onboarding-peran");
  }

  redirect(getSafeNextPath(nextParam, "petani"));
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
            "Kode akses instansi wajib berformat MLG-DTPHP-YYYY-XXXX (contoh: MLG-DTPHP-2026-8841).",
        });
      }
    }
  });

/**
 * Penyelesaian Onboarding 3-langkah -> menetapkan peran aktif di cookie HttpOnly
 * dan langsung mengarahkan ke dasbor yang sesuai.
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
    kodeInstansi: String(formData.get("kodeInstansi") ?? "").trim(),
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
      formError: "Beberapa kolom profil masih perlu dilengkapi sebelum masuk dasbor.",
      fieldErrors,
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    `demo:${parsed.data.peran}`,
    SESSION_COOKIE_OPTIONS
  );
  revalidatePath("/", "layout");

  redirect(getRoleHomePath(parsed.data.peran));
}

/**
 * Pintasan Ganti Peran Demo (dari Floating Profile Card) —
 * memperbarui cookie sesi HttpOnly di server lalu membuka dasbor peran tujuan.
 */
export async function switchDemoRoleAction(targetRole: UserRole): Promise<void> {
  const parsed = userRoleSchema.safeParse(targetRole);
  if (!parsed.success) {
    redirect("/masuk");
  }

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    `demo:${parsed.data}`,
    SESSION_COOKIE_OPTIONS
  );
  revalidatePath("/", "layout");
  redirect(getRoleHomePath(parsed.data));
}

/**
 * Keluar dari akun (dijalankan setelah konfirmasi di ConfirmationModal Overlay 21).
 */
export async function logoutAccountAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  revalidatePath("/", "layout");
  redirect("/masuk");
}
