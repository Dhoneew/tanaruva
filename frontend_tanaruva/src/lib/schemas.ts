import { z } from "zod";

/**
 * Skema validasi Zod 4 — selaras 100% dengan aturan bisnis Tanaruva_UI
 * (Board 13089 Empty States & Aturan Validasi Form, serta Overlay 05–21).
 */

export const userRoleSchema = z.enum(["petani", "mitra_serap", "pemantau"]);

export const loginSchema = z.object({
  email: z.email("Masukkan alamat email yang valid."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter."),
});

export const registerSchema = z.object({
  namaLengkap: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(80, "Nama lengkap maksimal 80 karakter."),
  email: z.email("Masukkan alamat email yang valid."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
  setujuPrivasi: z.literal(true, {
    error: "Anda perlu menyetujui kebijakan privasi data Tanaruva.",
  }),
});

export const kodeInstansiRegex = /^MLG-DTPHP-\d{4}-[A-Z0-9]{4,8}$/;

export const onboardingRoleSchema = z
  .object({
    peran: userRoleSchema,
    organisasi: z
      .string()
      .trim()
      .min(3, "Nama kelompok tani, usaha, atau unit instansi minimal 3 karakter."),
    kecamatan: z.string().trim().min(2, "Pilih kecamatan di Kabupaten Malang."),
    kodeInstansi: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.peran === "pemantau") {
      if (!data.kodeInstansi || !kodeInstansiRegex.test(data.kodeInstansi)) {
        ctx.addIssue({
          code: "custom",
          path: ["kodeInstansi"],
          message:
            "Kode akses instansi wajib berformat MLG-DTPHP-YYYY-XXXX atau ajukan verifikasi admin dinas.",
        });
      }
    }
  });

/**
 * Aturan bisnis Rencana Tanam (Board 13089):
 * - Rentang valid 0,05–50,00 ha per petak.
 * - Nilai rencana tanam tidak boleh melebihi sisa luas lahan aktif terdaftar.
 */
export const rencanaTanamSchema = z
  .object({
    petakLahanId: z.string().min(1, "Pilih petak lahan terdaftar."),
    kecamatanId: z.string().min(1, "Pilih kecamatan."),
    komoditasId: z.string().min(1, "Pilih komoditas."),
    luasTanamHa: z
      .number({ error: "Masukkan luas tanam berupa angka." })
      .min(0.05, "Luas tanam minimal 0,05 ha per petak.")
      .max(50, "Luas tanam maksimal 50,00 ha per petak."),
    sisaLuasLahanHa: z
      .number()
      .min(0.05, "Sisa luas lahan aktif tidak mencukupi."),
    tanggalTanam: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Gunakan format tanggal YYYY-MM-DD."),
  })
  .superRefine((data, ctx) => {
    if (data.luasTanamHa > data.sisaLuasLahanHa) {
      ctx.addIssue({
        code: "custom",
        path: ["luasTanamHa"],
        message: `Luas tanam (${data.luasTanamHa.toFixed(2)} ha) melebihi sisa lahan aktif (${data.sisaLuasLahanHa.toFixed(2)} ha).`,
      });
    }
  });

/**
 * Aturan bisnis Penawaran Panen (Board 13089):
 * - Tanggal estimasi panen minimal 14 hari dari hari ini.
 * - Harga dan volume harus positif.
 */
export const penawaranPanenSchema = z
  .object({
    komoditas: z.string().min(2, "Pilih komoditas hasil panen."),
    grade: z.enum(["A", "B", "C"]),
    volumeTon: z
      .number({ error: "Masukkan perkiraan volume panen." })
      .min(0.1, "Volume minimal 0,1 ton.")
      .max(500, "Volume maksimal 500 ton per penawaran."),
    hargaPerKg: z
      .number({ error: "Masukkan harga per kilogram." })
      .min(500, "Harga minimal Rp500/kg.")
      .max(500000, "Periksa kembali nominal harga per kg."),
    tanggalPanen: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal estimasi panen."),
  })
  .superRefine((data, ctx) => {
    const target = new Date(`${data.tanggalPanen}T00:00:00`);
    const minDate = new Date();
    minDate.setHours(0, 0, 0, 0);
    minDate.setDate(minDate.getDate() + 14);
    if (Number.isNaN(target.getTime()) || target < minDate) {
      ctx.addIssue({
        code: "custom",
        path: ["tanggalPanen"],
        message: "Tanggal panen minimal 14 hari dari hari ini.",
      });
    }
  });

/**
 * Aturan bisnis Pengajuan Pembelian Mitra:
 * - Volume tawaran tidak boleh melebihi stok tersedia petani.
 */
export const pengajuanPembelianSchema = z
  .object({
    penawaranId: z.string().min(1),
    volumeTawaranTon: z
      .number({ error: "Masukkan volume pembelian." })
      .min(0.1, "Volume pembelian minimal 0,1 ton."),
    stokTersediaTon: z.number().positive(),
    hargaTawaranPerKg: z
      .number({ error: "Masukkan harga penawaran." })
      .min(500, "Harga penawaran minimal Rp500/kg."),
    catatanPengiriman: z.string().trim().max(300).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.volumeTawaranTon > data.stokTersediaTon) {
      ctx.addIssue({
        code: "custom",
        path: ["volumeTawaranTon"],
        message: `Volume tawaran (${data.volumeTawaranTon} ton) melebihi stok tersedia (${data.stokTersediaTon} ton).`,
      });
    }
  });

/**
 * Aturan bisnis Pembatalan Kesepakatan (Overlay 10):
 * - Pembatalan wajib memilih alasan terstruktur agar stok petani tidak terkunci sepihak.
 */
export const alasanPembatalanOptions = [
  "gagal_panen_cuaca",
  "perubahan_volume_lapangan",
  "kendala_armada_logistik",
  "kesepakatan_jadwal_ulang",
  "lainnya",
] as const;

export const pembatalanKesepakatanSchema = z.object({
  kesepakatanId: z.string().min(1, "ID kesepakatan wajib tersedia."),
  alasan: z.enum(alasanPembatalanOptions, {
    error: "Pilih alasan pembatalan terlebih dahulu.",
  }),
  penjelasanSingkat: z
    .string()
    .trim()
    .min(10, "Jelaskan alasan pembatalan minimal 10 karakter.")
    .max(400, "Penjelasan maksimal 400 karakter."),
});

/**
 * Aturan bisnis Keputusan Verifikasi Lapangan PPL (Overlay 11):
 */
export const keputusanVerifikasiSchema = z
  .object({
    laporanId: z.string().min(1),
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
        message: "Catatan verifikasi minimal 10 karakter saat meminta revisi atau menolak.",
      });
    }
  });

/**
 * Validasi Pengajuan Penghapusan Akun (Overlay 20):
 * - Ditolak bila masih ada kesepakatan berstatus Diterima agar stok petani tidak terkunci.
 */
export const hapusAkunSchema = z
  .object({
    konfirmasiFrasa: z.literal("HAPUS AKUN", {
      error: 'Ketik "HAPUS AKUN" untuk mengonfirmasi.',
    }),
    kesepakatanAktifDiterima: z.number().int().min(0),
  })
  .superRefine((data, ctx) => {
    if (data.kesepakatanAktifDiterima > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["kesepakatanAktifDiterima"],
        message: `Masih terdapat ${data.kesepakatanAktifDiterima} kesepakatan berstatus Diterima. Selesaikan serah terima atau batalkan beralasan terlebih dahulu.`,
      });
    }
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type OnboardingRoleInput = z.infer<typeof onboardingRoleSchema>;
export type RencanaTanamInput = z.infer<typeof rencanaTanamSchema>;
export type PenawaranPanenInput = z.infer<typeof penawaranPanenSchema>;
export type PengajuanPembelianInput = z.infer<typeof pengajuanPembelianSchema>;
export type PembatalanKesepakatanInput = z.infer<typeof pembatalanKesepakatanSchema>;
export type KeputusanVerifikasiInput = z.infer<typeof keputusanVerifikasiSchema>;
export type HapusAkunInput = z.infer<typeof hapusAkunSchema>;
