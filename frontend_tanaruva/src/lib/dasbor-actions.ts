"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession } from "@/lib/dal";
import {
  formatAngkaId,
  hitungSimulasiKuota,
  KUOTA_TERKALIBRASI_MALANG,
} from "@/lib/mock-data";
import {
  keputusanVerifikasiSchema,
  pembatalanKesepakatanSchema,
  penawaranPanenSchema,
} from "@/lib/schemas";

export interface DasborActionState {
  status: "idle" | "error" | "success";
  title?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
  data?: Record<string, string | number | boolean>;
}

function collectFieldErrors(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!map[key]) map[key] = issue.message;
  }
  return map;
}

/**
 * 1. PETANI — Simpan Rencana Tanam (Zod 4 + kalibrasi kuota 142,35 -> 142,70 / 150 ha)
 */
const formRencanaTanamSchema = z
  .object({
    lahanNama: z.string().trim().min(2, "Pilih petak lahan terdaftar."),
    komoditasId: z.enum([
      "pujon-cabai-rawit",
      "pujon-kubis",
      "pujon-bawang-merah",
    ]),
    luasHa: z
      .number({ error: "Masukkan luas tanam berupa angka." })
      .min(0.05, "Luas tanam minimal 0,05 ha per petak.")
      .max(50, "Luas tanam maksimal 50,00 ha per petak."),
    tanggalPanen: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih perkiraan tanggal panen."),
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

export async function simpanRencanaTanamAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Tindakan ini hanya tersedia untuk akun Petani aktif.",
    };
  }

  const parsed = formRencanaTanamSchema.safeParse({
    lahanNama: String(formData.get("lahanNama") ?? ""),
    komoditasId: String(formData.get("komoditasId") ?? "pujon-kubis"),
    luasHa: Number(String(formData.get("luasHa") ?? "0").replace(",", ".")),
    tanggalPanen: String(formData.get("tanggalPanen") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Perbaikan Data",
      message: "Periksa kembali luas lahan (0,05–50 ha) dan tanggal panen (minimal 14 hari).",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const kuota =
    KUOTA_TERKALIBRASI_MALANG.find((k) => k.id === parsed.data.komoditasId) ??
    KUOTA_TERKALIBRASI_MALANG[1];

  const sim = hitungSimulasiKuota(
    kuota.luasAktifHa,
    kuota.batasAmanHa,
    parsed.data.luasHa
  );

  if (sim.statusSesudah === "penuh") {
    return {
      status: "error",
      title: "Aksi Ditolak: Batas Kuota Zona Merah Tercapai",
      message: `Penambahan ${formatAngkaId(parsed.data.luasHa)} ha mendorong ${kuota.komoditas} ${kuota.kecamatan} menjadi ${formatAngkaId(sim.luasSesudahHa)} / ${formatAngkaId(sim.batasAmanHa, 0)} ha (${formatAngkaId(sim.rasioSesudahPersen, 1)}%). Pilih Kubis Dataran Tinggi (Zona Hijau) sebagai alternatif aman.`,
      fieldErrors: {
        komoditasId: "Kuota komoditas ini melewati ambang 95% (Zona Merah).",
      },
    };
  }

  revalidatePath("/dasbor/petani");
  revalidatePath("/dasbor/petani/perencana-tanam");
  revalidatePath("/peta-pangan");

  return {
    status: "success",
    title: "Rencana Tanam & Kuota Diperbarui",
    message: `${kuota.komoditas} ${formatAngkaId(parsed.data.luasHa)} ha di ${parsed.data.lahanNama} resmi terjadwal (${formatAngkaId(sim.luasSesudahHa)} / ${formatAngkaId(sim.batasAmanHa, 0)} ha · ${formatAngkaId(sim.rasioSesudahPersen, 1)}%).`,
  };
}

/**
 * 2. PETANI — Catat & Publikasikan Penawaran Panen (volume <= stok tersedia)
 */
export async function catatPenawaranPanenAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya akun Petani yang dapat mempublikasikan penawaran panen.",
    };
  }

  const stokTersediaTon = Number(
    String(formData.get("stokTersediaTon") ?? "5").replace(",", ".")
  );
  const volumeTon = Number(
    String(formData.get("volumeTon") ?? "0").replace(",", ".")
  );

  const parsed = penawaranPanenSchema.safeParse({
    komoditas: String(formData.get("komoditas") ?? ""),
    grade: String(formData.get("grade") ?? "A"),
    volumeTon,
    hargaPerKg: Number(String(formData.get("hargaPerKg") ?? "0")),
    tanggalPanen: String(formData.get("tanggalPanen") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Perbaikan Data",
      message: "Pastikan volume, harga per kg, dan tanggal panen (minimal 14 hari) sudah sesuai.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  if (parsed.data.volumeTon > stokTersediaTon) {
    return {
      status: "error",
      title: "Volume Melebihi Estimasi Stok",
      message: `Volume penawaran (${formatAngkaId(parsed.data.volumeTon, 1)} ton) tidak boleh melebihi estimasi stok tersedia (${formatAngkaId(stokTersediaTon, 1)} ton).`,
      fieldErrors: {
        volumeTon: `Maksimal ${formatAngkaId(stokTersediaTon, 1)} ton sesuai estimasi lahan.`,
      },
    };
  }

  revalidatePath("/dasbor/petani/kelola-panen");
  return {
    status: "success",
    title: "Penawaran Panen Dipublikasikan",
    message: `${parsed.data.komoditas} Grade ${parsed.data.grade} (${formatAngkaId(parsed.data.volumeTon, 1)} ton) kini tampil bagi Mitra Serap Malang Raya.`,
  };
}

/**
 * 3. PETANI — Batalkan Penawaran Panen (Overlay 19)
 */
export async function batalkanPenawaranAction(
  penawaranId: string
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return { status: "error", title: "Akses Ditolak", message: "Perlu sesi Petani aktif." };
  }
  if (!penawaranId) {
    return { status: "error", title: "Data Tidak Valid", message: "Penawaran tidak ditemukan." };
  }

  revalidatePath("/dasbor/petani/kelola-panen");
  return {
    status: "success",
    title: "Penawaran Panen Dibatalkan",
    message:
      "Stok telah ditarik dari daftar panen dan seluruh tawaran mitra yang belum disetujui otomatis ditutup.",
  };
}

/**
 * 4. PETANI — Simpan / Ubah Petak Lahan (0,05–50 ha)
 */
const formLahanSchema = z.object({
  namaPetak: z.string().trim().min(3, "Nama petak lahan minimal 3 karakter."),
  kecamatan: z.string().trim().min(2, "Pilih kecamatan lokasi lahan."),
  desaBlok: z.string().trim().min(3, "Masukkan nama desa atau blok lahan."),
  luasHa: z
    .number({ error: "Masukkan luas lahan berupa angka." })
    .min(0.05, "Luas lahan minimal 0,05 ha per petak.")
    .max(50, "Luas lahan maksimal 50,00 ha per petak."),
  komoditasAktif: z.string().trim().min(2, "Pilih komoditas aktif atau rotasi."),
});

export async function simpanLahanAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return { status: "error", title: "Akses Ditolak", message: "Hanya akun Petani yang dapat mengelola lahan." };
  }

  const parsed = formLahanSchema.safeParse({
    namaPetak: String(formData.get("namaPetak") ?? ""),
    kecamatan: String(formData.get("kecamatan") ?? ""),
    desaBlok: String(formData.get("desaBlok") ?? ""),
    luasHa: Number(String(formData.get("luasHa") ?? "0").replace(",", ".")),
    komoditasAktif: String(formData.get("komoditasAktif") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Perbaikan Data Lahan",
      message: "Pastikan nama petak, desa, dan luas lahan (0,05–50 ha) terisi benar.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  revalidatePath("/dasbor/petani/lahan");
  revalidatePath("/dasbor/petani");
  return {
    status: "success",
    title: "Data Petak Lahan Disimpan",
    message: `${parsed.data.namaPetak} (${formatAngkaId(parsed.data.luasHa)} ha, Kec. ${parsed.data.kecamatan}) berhasil ditambahkan dan dikirim ke antrean verifikasi PPL.`,
    data: {
      id: `lh-${crypto.randomUUID().slice(0, 8)}`,
      namaPetak: parsed.data.namaPetak,
      kecamatan: parsed.data.kecamatan,
      desaBlok: parsed.data.desaBlok,
      luasHa: parsed.data.luasHa,
      komoditasAktif: parsed.data.komoditasAktif,
    },
  };
}

/**
 * 5. PETANI — Simpan Profil & Privasi WhatsApp
 */
const profilPetaniSchema = z.object({
  nama: z.string().trim().min(3, "Nama lengkap minimal 3 karakter."),
  gapoktan: z.string().trim().min(2, "Nama kelompok tani minimal 2 karakter."),
  kecamatan: z.string().trim().min(2, "Pilih kecamatan domisili."),
  whatsapp: z.string().trim().min(9, "Masukkan nomor WhatsApp aktif."),
});

export async function simpanProfilPetaniAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return { status: "error", title: "Akses Ditolak", message: "Perlu akun Petani." };
  }

  const parsed = profilPetaniSchema.safeParse({
    nama: String(formData.get("nama") ?? ""),
    gapoktan: String(formData.get("gapoktan") ?? ""),
    kecamatan: String(formData.get("kecamatan") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Perbaikan Profil",
      message: "Periksa kembali nama lengkap, Gapoktan, dan nomor WhatsApp aktif.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  revalidatePath("/dasbor/petani/profil");
  return {
    status: "success",
    title: "Profil Petani Diperbarui",
    message:
      "Pengaturan profil dan penyamaran nomor WhatsApp publik berhasil disimpan.",
  };
}

/**
 * 6. MITRA SERAP — Tambah / Ubah Kebutuhan Pembelian Pratanam
 */
const kebutuhanPratanamSchema = z.object({
  komoditas: z.string().trim().min(2, "Pilih komoditas kebutuhan."),
  grade: z.enum(["A", "B", "Campur"]),
  volumeTon: z
    .number({ error: "Masukkan volume kebutuhan." })
    .min(0.5, "Volume pratanam minimal 0,5 ton.")
    .max(500, "Volume maksimal 500 ton."),
  hargaTargetPerKg: z
    .number({ error: "Masukkan harga acuan per kg." })
    .min(1000, "Harga acuan minimal Rp1.000/kg."),
  wilayahPrioritas: z.string().trim().min(2, "Pilih kecamatan prioritas."),
  periodeKirim: z.string().trim().min(4, "Masukkan periode kirim."),
});

export async function simpanKebutuhanPratanamAction(
  input: z.infer<typeof kebutuhanPratanamSchema>
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "mitra_serap") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya Mitra Serap yang dapat memasang kebutuhan pratanam.",
    };
  }

  const parsed = kebutuhanPratanamSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Perbaikan Kebutuhan",
      message: "Periksa kembali volume minimal 0,5 ton dan harga acuan per kg.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  revalidatePath("/dasbor/mitra/kebutuhan");
  revalidatePath("/dasbor/mitra");
  return {
    status: "success",
    title: "Kebutuhan Pratanam Dipublikasikan",
    message: `Target serapan ${parsed.data.komoditas} ${formatAngkaId(parsed.data.volumeTon, 1)} ton telah tampil untuk petani di ${parsed.data.wilayahPrioritas}.`,
  };
}

/**
 * 7. MITRA SERAP — Pembatalan Kesepakatan Beralasan Wajib
 */
export async function batalkanKesepakatanMitraAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "mitra_serap") {
    return { status: "error", title: "Akses Ditolak", message: "Perlu akun Mitra Serap." };
  }

  const parsed = pembatalanKesepakatanSchema.safeParse({
    kesepakatanId: String(formData.get("kesepakatanId") ?? ""),
    alasan: String(formData.get("alasan") ?? ""),
    penjelasanSingkat: String(formData.get("penjelasanSingkat") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Alasan Pembatalan Wajib Diisi",
      message: "Pilih kategori alasan dan tulis penjelasan minimal 10 karakter agar stok petani tercatat rapi.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  revalidatePath("/dasbor/mitra/kesepakatan");
  return {
    status: "success",
    title: "Kesepakatan Dibatalkan dengan Catatan",
    message:
      "Alasan pembatalan tersimpan dan stok petani otomatis dibuka kembali untuk penawaran lain.",
  };
}

/**
 * 8. MITRA SERAP — Validasi Penghapusan Akun (Overlay 20)
 */
export async function ajukanHapusAkunMitraAction(
  kesepakatanAktifDiterima: number
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "mitra_serap") {
    return { status: "error", title: "Akses Ditolak", message: "Perlu akun Mitra Serap." };
  }

  if (kesepakatanAktifDiterima > 0) {
    return {
      status: "error",
      title: "Penghapusan Akun Ditolak",
      message: `Masih terdeteksi ${kesepakatanAktifDiterima} kesepakatan berstatus Diterima. Selesaikan serah terima terlebih dahulu agar stok petani tidak terkunci.`,
    };
  }

  return {
    status: "success",
    title: "Pengajuan Penghapusan Akun Dicatat",
    message: "Permintaan Anda akan diverifikasi admin Tanaruva dalam 1x24 jam.",
  };
}

/**
 * 9. PEMANTAU — Proses Keputusan Verifikasi Lapangan PPL
 */
export async function prosesVerifikasiLapanganAction(input: {
  laporanId: string;
  keputusan: "setujui" | "revisi" | "tolak";
  catatanPpl?: string;
}): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "pemantau") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya Pemantau DTPHP terverifikasi yang dapat memproses laporan lapangan.",
    };
  }

  const parsed = keputusanVerifikasiSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      title: "Catatan Verifikasi Wajib Diisi",
      message:
        parsed.error.issues[0]?.message ??
        "Lengkapi catatan minimal 10 karakter sebelum meminta revisi atau menolak.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  revalidatePath("/dasbor/pemantau/verifikasi");
  revalidatePath("/dasbor/pemantau");
  revalidatePath("/peta-pangan");

  const label =
    parsed.data.keputusan === "setujui"
      ? "Laporan Disetujui & Kuota Terkalibrasi"
      : parsed.data.keputusan === "revisi"
      ? "Permintaan Revisi Dikirim ke Petani"
      : "Laporan Ditolak dengan Catatan PPL";

  return {
    status: "success",
    title: label,
    message:
      "Perubahan status verifikasi langsung memperbarui data luas sah di Peta Pangan Kabupaten Malang.",
  };
}

/**
 * 10. PEMANTAU — Ubah Kuota Aman Kecamatan/Komoditas
 */
const kuotaAmanUpdateSchema = z.object({
  kecamatanId: z.string().min(1),
  kecamatanNama: z.string().min(1),
  komoditas: z.string().min(1),
  kuotaAmanBaruHa: z
    .number({ error: "Masukkan batas kuota aman berupa angka." })
    .min(10, "Batas kuota aman minimal 10 ha.")
    .max(5000, "Batas kuota aman maksimal 5.000 ha."),
  alasanKalibrasi: z
    .string()
    .trim()
    .min(8, "Tuliskan dasar kalibrasi kuota minimal 8 karakter."),
});

export async function simpanKuotaAmanAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "pemantau") {
    return { status: "error", title: "Akses Ditolak", message: "Hanya Pemantau yang dapat mengatur kuota aman." };
  }

  const parsed = kuotaAmanUpdateSchema.safeParse({
    kecamatanId: String(formData.get("kecamatanId") ?? ""),
    kecamatanNama: String(formData.get("kecamatanNama") ?? ""),
    komoditas: String(formData.get("komoditas") ?? ""),
    kuotaAmanBaruHa: Number(String(formData.get("kuotaAmanBaruHa") ?? "0")),
    alasanKalibrasi: String(formData.get("alasanKalibrasi") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Perbaikan Data Kuota",
      message: "Pastikan batas kuota aman (10–5.000 ha) dan alasan kalibrasi terisi.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  revalidatePath("/dasbor/pemantau/kuota-aman");
  revalidatePath("/dasbor/pemantau");
  revalidatePath("/peta-pangan");
  revalidatePath("/peta-pangan/tabel");

  return {
    status: "success",
    title: "Kuota Aman Wilayah Diperbarui",
    message: `Kuota aman ${parsed.data.komoditas} Kec. ${parsed.data.kecamatanNama} ditetapkan menjadi ${parsed.data.kuotaAmanBaruHa.toLocaleString("id-ID")} ha dan langsung disinkronkan ke Peta Pangan.`,
    data: {
      kecamatanId: parsed.data.kecamatanId,
      kuotaAmanBaruHa: parsed.data.kuotaAmanBaruHa,
    },
  };
}

/**
 * 11. PEMANTAU — Tambah / Ubah / Terbitkan Panduan Pustaka Tani
 */
const panduanPustakaSchema = z.object({
  judul: z.string().trim().min(6, "Judul panduan minimal 6 karakter.").max(120),
  kategori: z.string().trim().min(2, "Pilih kategori panduan."),
  komoditas: z.string().trim().min(2, "Pilih komoditas rujukan."),
  ringkasan: z.string().trim().min(12, "Ringkasan panduan minimal 12 karakter.").max(260),
  isiUtama: z.string().trim().min(20, "Tuliskan langkah praktis minimal 20 karakter."),
});

export async function simpanPanduanPustakaAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "pemantau") {
    return { status: "error", title: "Akses Ditolak", message: "Hanya Pemantau DTPHP yang dapat mengelola Pustaka Tani." };
  }

  const parsed = panduanPustakaSchema.safeParse({
    judul: String(formData.get("judul") ?? ""),
    kategori: String(formData.get("kategori") ?? ""),
    komoditas: String(formData.get("komoditas") ?? ""),
    ringkasan: String(formData.get("ringkasan") ?? ""),
    isiUtama: String(formData.get("isiUtama") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Lengkapi Konten Panduan",
      message: "Pastikan judul, komoditas, ringkasan, dan langkah budidaya terisi lengkap.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  revalidatePath("/dasbor/pemantau/pustaka-tani");
  revalidatePath("/pustaka-tani");
  return {
    status: "success",
    title: "Panduan Pustaka Tani Disimpan",
    message: `“${parsed.data.judul}” berhasil disimpan dan siap dibaca langsung petani di web Pustaka Tani.`,
    data: {
      id: `ps-${crypto.randomUUID().slice(0, 8)}`,
      judul: parsed.data.judul,
      kategori: parsed.data.kategori,
      komoditas: parsed.data.komoditas,
      ringkasan: parsed.data.ringkasan,
    },
  };
}
