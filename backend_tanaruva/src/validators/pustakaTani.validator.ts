import { z } from "zod";

export const kategoriPustakaSchema = z.enum([
  "Budidaya",
  "Pemilihan Bibit",
  "Persiapan Lahan",
  "Pemupukan",
  "Pascapanen",
  "Penyimpanan",
  "Pengolahan Hasil",
]);

const bagianPanduanSchema = z.object({
  judul: z.string().trim().min(3, "Judul bagian minimal 3 karakter.").max(140),
  paragraf: z.string().trim().max(2000).optional(),
  langkah: z.array(z.string().trim().min(3).max(400)).optional(),
});

export const listPustakaQuerySchema = z.object({
  kategori: z.string().trim().max(60).optional(),
  komoditas: z.string().trim().max(100).optional(),
  q: z.string().trim().max(120).optional(),
});

export const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug panduan tidak valid."),
});

export const createPustakaBodySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung.")
    .optional(),
  judul: z.string().trim().min(6, "Judul panduan minimal 6 karakter.").max(160),
  ringkasan: z.string().trim().min(12, "Ringkasan minimal 12 karakter.").max(400),
  kategori: kategoriPustakaSchema,
  komoditasId: z.string().trim().max(64).optional(),
  komoditasNama: z.string().trim().min(2, "Nama komoditas wajib diisi.").max(100),
  badgeLabel: z.string().trim().max(60).optional(),
  waktuBaca: z.string().trim().max(40).optional(),
  siklusPanen: z.string().trim().max(40).optional(),
  ketinggian: z.string().trim().max(60).optional(),
  kuotaReferensi: z.string().trim().max(60).optional(),
  hargaAcuan: z.string().trim().max(60).optional(),
  lokasiFoto: z.string().trim().max(160).optional(),
  gambarUrl: z.string().trim().max(300).optional(),
  petaQuery: z.string().trim().max(180).optional(),
  bagian: z.array(bagianPanduanSchema).min(1, "Minimal cantumkan 1 bagian isi panduan."),
  status: z.enum(["draf", "terbit", "arsip"]).optional().default("terbit"),
});

export const updatePustakaBodySchema = createPustakaBodySchema.partial();

export type ListPustakaQuery = z.infer<typeof listPustakaQuerySchema>;
export type CreatePustakaBody = z.infer<typeof createPustakaBodySchema>;
export type UpdatePustakaBody = z.infer<typeof updatePustakaBodySchema>;
