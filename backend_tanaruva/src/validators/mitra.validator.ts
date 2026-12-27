import { z } from "zod";

export const alasanPembatalanOptions = [
  "gagal_panen_cuaca",
  "perubahan_volume_lapangan",
  "kendala_armada_logistik",
  "kesepakatan_jadwal_ulang",
  "lainnya",
] as const;

export const createKebutuhanBodySchema = z.object({
  komoditasId: z.string().trim().min(2, "Pilih komoditas kebutuhan.").max(64),
  kecamatanPrioritasId: z.string().trim().max(64).optional(),
  wilayahPrioritas: z.string().trim().min(2, "Pilih wilayah prioritas.").max(120),
  grade: z.enum(["A", "B", "Campur"]).default("A"),
  volumeTon: z.coerce
    .number({ error: "Masukkan volume kebutuhan." })
    .min(0.5, "Volume pratanam minimal 0,5 ton.")
    .max(500, "Volume maksimal 500 ton."),
  hargaTargetPerKg: z.coerce
    .number({ error: "Masukkan harga target per kg." })
    .int()
    .min(1000, "Harga acuan minimal Rp1.000/kg.")
    .max(500_000),
  periodeKirim: z.string().trim().min(4, "Masukkan periode pengiriman.").max(80),
  catatan: z.string().trim().max(400).optional().default(""),
});

export const updateKebutuhanBodySchema = createKebutuhanBodySchema
  .extend({
    status: z.enum(["aktif", "terpenuhi", "ditutup"]).optional(),
  })
  .partial();

export const createKesepakatanBodySchema = z.object({
  panenId: z.uuid("ID penawaran panen tidak valid."),
  volumeTawaranTon: z.coerce
    .number({ error: "Masukkan volume tawaran." })
    .min(0.1, "Volume tawaran minimal 0,1 ton.")
    .max(500),
  hargaTawaranPerKg: z.coerce
    .number({ error: "Masukkan harga penawaran per kg." })
    .int()
    .min(500, "Harga penawaran minimal Rp500/kg.")
    .max(500_000),
  catatanPengiriman: z.string().trim().max(300).optional().default(""),
});

export const batalKesepakatanBodySchema = z.object({
  alasan: z.enum(alasanPembatalanOptions, {
    error: "Pilih kategori alasan pembatalan terlebih dahulu.",
  }),
  penjelasanSingkat: z
    .string()
    .trim()
    .min(10, "Jelaskan alasan pembatalan minimal 10 karakter.")
    .max(400, "Penjelasan maksimal 400 karakter."),
});

export type CreateKebutuhanBody = z.infer<typeof createKebutuhanBodySchema>;
export type UpdateKebutuhanBody = z.infer<typeof updateKebutuhanBodySchema>;
export type CreateKesepakatanBody = z.infer<typeof createKesepakatanBodySchema>;
export type BatalKesepakatanBody = z.infer<typeof batalKesepakatanBodySchema>;
