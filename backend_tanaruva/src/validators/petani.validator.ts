import { z } from "zod";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const uuidParamSchema = z.object({
  id: z.uuid("Format ID tidak valid."),
});

export const tawaranParamSchema = z.object({
  tawaranId: z.uuid("Format ID tawaran tidak valid."),
});

export const createLahanBodySchema = z.object({
  namaPetak: z.string().trim().min(3, "Nama petak lahan minimal 3 karakter.").max(140),
  kecamatanId: z.string().trim().min(2, "Pilih kecamatan lokasi lahan.").max(64),
  desaBlok: z.string().trim().min(3, "Nama desa atau blok minimal 3 karakter.").max(160),
  luasHa: z.coerce
    .number({ error: "Luas lahan harus berupa angka." })
    .min(0.05, "Luas lahan minimal 0,05 ha per petak.")
    .max(50, "Luas lahan maksimal 50,00 ha per petak."),
  komoditasAktif: z.string().trim().min(2, "Pilih komoditas aktif atau rotasi.").max(100),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
});

export const updateLahanBodySchema = createLahanBodySchema.partial();

export const createRencanaTanamBodySchema = z
  .object({
    lahanId: z.uuid("Pilih petak lahan terdaftar yang valid."),
    komoditasId: z.string().trim().min(2, "Pilih komoditas yang akan ditanam.").max(64),
    luasTanamHa: z.coerce
      .number({ error: "Luas tanam harus berupa angka." })
      .min(0.05, "Luas tanam minimal 0,05 ha per petak.")
      .max(50, "Luas tanam maksimal 50,00 ha per petak."),
    tanggalTanam: z.string().regex(dateRegex, "Gunakan format tanggal YYYY-MM-DD."),
    estimasiPanenTanggal: z
      .string()
      .regex(dateRegex, "Gunakan format tanggal panen YYYY-MM-DD."),
  })
  .superRefine((data, ctx) => {
    const start = new Date(`${data.tanggalTanam}T00:00:00Z`);
    const end = new Date(`${data.estimasiPanenTanggal}T00:00:00Z`);
    const diffDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    if (Number.isNaN(diffDays) || diffDays < 14) {
      ctx.addIssue({
        code: "custom",
        path: ["estimasiPanenTanggal"],
        message: "Tanggal estimasi panen minimal 14 hari setelah tanggal tanam.",
      });
    }
  });

export const updateRencanaTanamBodySchema = z.object({
  luasTanamHa: z.coerce.number().min(0.05).max(50).optional(),
  tanggalTanam: z.string().regex(dateRegex).optional(),
  estimasiPanenTanggal: z.string().regex(dateRegex).optional(),
  status: z.enum(["terjadwal", "aktif", "selesai", "dibatalkan"]).optional(),
});

export const createPanenBodySchema = z
  .object({
    rencanaTanamId: z.uuid().optional(),
    kecamatanId: z.string().trim().min(2, "Pilih kecamatan asal panen.").max(64),
    komoditasId: z.string().trim().min(2, "Pilih komoditas hasil panen.").max(64),
    grade: z.enum(["A", "B", "C"]).default("A"),
    estimasiStokTon: z.coerce
      .number({ error: "Masukkan estimasi stok panen." })
      .min(0.1, "Estimasi stok minimal 0,1 ton.")
      .max(1000),
    volumeTon: z.coerce
      .number({ error: "Masukkan volume penawaran." })
      .min(0.1, "Volume minimal 0,1 ton.")
      .max(500, "Volume maksimal 500 ton per penawaran."),
    hargaPerKg: z.coerce
      .number({ error: "Masukkan harga per kilogram." })
      .int("Harga per kg harus bilangan bulat.")
      .min(500, "Harga minimal Rp500/kg.")
      .max(500_000, "Periksa kembali nominal harga per kg."),
    tanggalPanen: z.string().regex(dateRegex, "Gunakan format tanggal YYYY-MM-DD."),
    catatan: z.string().trim().max(400).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.volumeTon > data.estimasiStokTon) {
      ctx.addIssue({
        code: "custom",
        path: ["volumeTon"],
        message: `Volume penawaran (${data.volumeTon} ton) tidak boleh melebihi estimasi stok tersedia (${data.estimasiStokTon} ton).`,
      });
    }

    const target = new Date(`${data.tanggalPanen}T00:00:00Z`);
    const minDate = new Date();
    minDate.setUTCHours(0, 0, 0, 0);
    minDate.setUTCDate(minDate.getUTCDate() + 14);
    if (Number.isNaN(target.getTime()) || target < minDate) {
      ctx.addIssue({
        code: "custom",
        path: ["tanggalPanen"],
        message: "Tanggal panen minimal 14 hari dari hari ini.",
      });
    }
  });

export const updatePanenBodySchema = z.object({
  grade: z.enum(["A", "B", "C"]).optional(),
  volumeTon: z.coerce.number().min(0.1).max(500).optional(),
  hargaPerKg: z.coerce.number().int().min(500).max(500_000).optional(),
  tanggalPanen: z.string().regex(dateRegex).optional(),
  status: z.enum(["draft", "tersedia", "sebagian_terserap", "habis", "dibatalkan"]).optional(),
  catatan: z.string().trim().max(400).optional(),
});

export const listPanenQuerySchema = z.object({
  kecamatanId: z.string().trim().max(64).optional(),
  komoditasId: z.string().trim().max(64).optional(),
  grade: z.enum(["A", "B", "C"]).optional(),
  status: z.enum(["draft", "tersedia", "sebagian_terserap", "habis", "dibatalkan"]).optional(),
});

export const proyeksiBulananQuerySchema = z.object({
  tahun: z.coerce.number().int().min(2020).max(2100).default(2026),
});

export const responTawaranBodySchema = z.object({
  keputusan: z.enum(["terima", "tolak"]),
});

export type CreateLahanBody = z.infer<typeof createLahanBodySchema>;
export type UpdateLahanBody = z.infer<typeof updateLahanBodySchema>;
export type CreateRencanaTanamBody = z.infer<typeof createRencanaTanamBodySchema>;
export type UpdateRencanaTanamBody = z.infer<typeof updateRencanaTanamBodySchema>;
export type CreatePanenBody = z.infer<typeof createPanenBodySchema>;
export type UpdatePanenBody = z.infer<typeof updatePanenBodySchema>;
export type ListPanenQuery = z.infer<typeof listPanenQuerySchema>;
export type ProyeksiBulananQuery = z.infer<typeof proyeksiBulananQuerySchema>;
export type ResponTawaranBody = z.infer<typeof responTawaranBodySchema>;
