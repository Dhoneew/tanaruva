import { z } from "zod";

export const jemiRekomendasiBodySchema = z.object({
  pertanyaan: z
    .string()
    .trim()
    .min(3, "Tuliskan pertanyaan atau kebutuhan tanam minimal 3 karakter.")
    .max(1000, "Pertanyaan maksimal 1.000 karakter."),
  kecamatanId: z.string().trim().max(64).optional(),
  komoditasId: z.string().trim().max(64).optional(),
  luasLahanHa: z.coerce.number().min(0.05).max(50).optional(),
  gejalaDaun: z.string().trim().max(500).optional(),
});

export const analisisDaunBodySchema = z.object({
  uploadedFileId: z.uuid("ID berkas unggahan tidak valid.").optional(),
  fotoUrl: z.string().trim().min(5, "URL foto daun tidak valid.").max(600),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]).optional(),
  komoditas: z.string().trim().min(2).max(100).optional(),
  catatanPetani: z.string().trim().max(500).optional(),
});

export const createLaporanHamaBodySchema = z.object({
  lahanId: z.uuid("ID lahan tidak valid.").optional(),
  uploadedFileId: z.uuid("ID berkas unggahan tidak valid.").optional(),
  fotoUrl: z.string().trim().min(5, "URL foto daun wajib diisi.").max(600),
  komoditas: z.string().trim().min(2, "Pilih komoditas tanaman.").max(100),
  diagnosis: z.string().trim().min(5, "Ringkasan diagnosis wajib diisi.").max(500),
  tingkatKeyakinan: z.string().trim().max(120).optional(),
  rekomendasi: z.array(z.string().trim().min(2).max(300)).max(6).optional(),
  catatanPetani: z.string().trim().max(500).optional(),
});

export type JemiRekomendasiBody = z.infer<typeof jemiRekomendasiBodySchema>;
export type AnalisisDaunBody = z.infer<typeof analisisDaunBodySchema>;
export type CreateLaporanHamaBody = z.infer<typeof createLaporanHamaBodySchema>;
