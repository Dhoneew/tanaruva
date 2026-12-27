import { z } from "zod";

export const userRoleSchema = z.enum(["petani", "mitra_serap", "pemantau"]);

export const kodeInstansiRegex = /^MLG-DTPHP-\d{4}-[A-Z0-9]{4,8}$/;

export const registerBodySchema = z.object({
  namaLengkap: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(80, "Nama lengkap maksimal 80 karakter."),
  email: z.email("Masukkan alamat email yang valid.").transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
  setujuPrivasi: z.literal(true, {
    error: "Anda perlu menyetujui kebijakan privasi data Tanaruva.",
  }),
  peranAwal: userRoleSchema.optional(),
});

export const loginBodySchema = z.object({
  email: z.email("Masukkan alamat email yang valid.").transform((v) => v.toLowerCase()),
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
});

/**
 * Autentikasi Google OAuth 2.0 produksi:
 * WAJIB mengirim idToken asli dari Google Identity Services yang diverifikasi server.
 * Tidak menerima email atau sub mentah dari klien.
 */
export const googleAuthBodySchema = z.object({
  idToken: z
    .string()
    .trim()
    .min(20, "Token identitas Google (idToken) wajib disertakan dan valid."),
  peranAwal: userRoleSchema.optional(),
});

export const verifyKodeInstansiQuerySchema = z.object({
  kode: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine(
      (v) => kodeInstansiRegex.test(v),
      "Format kode instansi wajib MLG-DTPHP-YYYY-XXXX."
    ),
});

export const onboardingBodySchema = z
  .object({
    peran: userRoleSchema,
    namaLengkap: z.string().trim().min(3).max(80).optional(),
    organisasi: z
      .string()
      .trim()
      .min(3, "Nama kelompok tani, usaha, atau unit instansi minimal 3 karakter.")
      .max(160),
    kecamatanId: z.string().trim().min(2, "Pilih kecamatan di Kabupaten Malang.").max(64),
    wilayah: z.string().trim().min(2).max(160).optional(),
    whatsapp: z
      .string()
      .trim()
      .min(9, "Masukkan nomor WhatsApp aktif yang valid.")
      .max(32),
    kodeInstansi: z
      .string()
      .trim()
      .transform((v) => v.toUpperCase())
      .optional(),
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

export const updateProfileBodySchema = z.object({
  namaLengkap: z.string().trim().min(3).max(80).optional(),
  organisasi: z.string().trim().min(2).max(160).optional(),
  kecamatanId: z.string().trim().min(2).max(64).optional(),
  wilayah: z.string().trim().min(2).max(160).optional(),
  whatsapp: z.string().trim().min(9).max(32).optional(),
});

export const deleteAccountBodySchema = z.object({
  konfirmasiFrasa: z.literal("HAPUS AKUN", {
    error: 'Ketik "HAPUS AKUN" untuk mengonfirmasi penghapusan akun.',
  }),
});

export const requestPemantauAccessBodySchema = z.object({
  organisasi: z.string().trim().max(160).optional(),
  wilayah: z.string().trim().max(160).optional(),
  whatsapp: z.string().trim().max(32).optional(),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type GoogleAuthBody = z.infer<typeof googleAuthBodySchema>;
export type OnboardingBody = z.infer<typeof onboardingBodySchema>;
export type UpdateProfileBody = z.infer<typeof updateProfileBodySchema>;
export type RequestPemantauAccessBody = z.infer<
  typeof requestPemantauAccessBodySchema
>;
