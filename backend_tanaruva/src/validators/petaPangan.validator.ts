import { z } from "zod";

export const listKecamatanQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  statusZona: z.enum(["aman", "waspada", "penuh", "netral"]).optional(),
  statusNeraca: z.enum(["surplus", "seimbang", "defisit", "netral"]).optional(),
  komoditas: z.string().trim().max(100).optional(),
  klaster: z.string().trim().max(80).optional(),
});

export const kecamatanParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "ID kecamatan hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
});

export const listKomoditasQuerySchema = z.object({
  kecamatanId: z.string().trim().max(64).optional(),
  kategori: z.string().trim().max(60).optional(),
});

export const simulasiKuotaBodySchema = z.object({
  kecamatanId: z.string().trim().min(2, "Pilih kecamatan tujuan."),
  komoditasId: z.string().trim().min(2, "Pilih komoditas yang akan disimulasikan."),
  tambahanHa: z.coerce
    .number({ error: "Luas tanam tambahan harus berupa angka." })
    .min(0.05, "Luas tanam minimal 0,05 ha.")
    .max(50, "Luas tanam maksimal 50,00 ha."),
});

export type ListKecamatanQuery = z.infer<typeof listKecamatanQuerySchema>;
export type ListKomoditasQuery = z.infer<typeof listKomoditasQuerySchema>;
export type SimulasiKuotaBody = z.infer<typeof simulasiKuotaBodySchema>;
