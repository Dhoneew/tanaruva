import { z } from "zod";

export const verifikasiParamSchema = z.object({
  tipe: z.enum(["lahan", "rencana-tanam", "laporan-hama", "mitra"]),
  id: z.uuid("Format ID laporan tidak valid."),
});

export const keputusanVerifikasiBodySchema = z
  .object({
    keputusan: z.enum(["setujui", "revisi", "tolak"]),
    catatanPpl: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      (data.keputusan === "revisi" || data.keputusan === "tolak") &&
      (!data.catatanPpl || data.catatanPpl.length < 10)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["catatanPpl"],
        message:
          "Catatan verifikasi minimal 10 karakter saat meminta revisi atau menolak laporan.",
      });
    }
  });

export const kuotaIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Format ID kuota komoditas tidak valid."),
});

export const updateKuotaAmanBodySchema = z.object({
  batasAmanBaruHa: z.coerce
    .number({ error: "Masukkan batas kuota aman berupa angka." })
    .min(10, "Batas kuota aman minimal 10 ha.")
    .max(5000, "Batas kuota aman maksimal 5.000 ha."),
  alasanKalibrasi: z
    .string()
    .trim()
    .min(8, "Tuliskan dasar kalibrasi kuota minimal 8 karakter.")
    .max(500),
});

export const updateSaranPenyaluranBodySchema = z.object({
  status: z.enum(["usulan", "disetujui", "dicatat", "selesai"]),
  catatanArahan: z.string().trim().max(500).optional(),
});

export const createKodeInstansiBodySchema = z.object({
  kode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^MLG-DTPHP-\d{4}-[A-Z0-9]{4,8}$/,
      "Format kode harus seperti MLG-DTPHP-2026-XXXX (4–8 huruf/angka di akhir)."
    )
    .optional(),
  instansi: z
    .string()
    .trim()
    .min(4, "Nama instansi/BPP minimal 4 karakter.")
    .max(140, "Nama instansi terlalu panjang."),
  kuotaMaks: z.coerce
    .number({ error: "Masukkan kuota petugas berupa angka." })
    .int("Kuota petugas harus bilangan bulat.")
    .min(1, "Kuota minimal 1 petugas.")
    .max(200, "Kuota maksimal 200 petugas.")
    .default(10),
});

export const kodeInstansiParamSchema = z.object({
  kode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{6,40}$/, "Format kode instansi tidak valid."),
});

export const toggleKodeInstansiBodySchema = z.object({
  isActive: z.boolean(),
});

export type KeputusanVerifikasiBody = z.infer<typeof keputusanVerifikasiBodySchema>;
export type UpdateKuotaAmanBody = z.infer<typeof updateKuotaAmanBodySchema>;
export type UpdateSaranPenyaluranBody = z.infer<typeof updateSaranPenyaluranBodySchema>;
export type CreateKodeInstansiBody = z.infer<typeof createKodeInstansiBodySchema>;
export type ToggleKodeInstansiBody = z.infer<typeof toggleKodeInstansiBodySchema>;
