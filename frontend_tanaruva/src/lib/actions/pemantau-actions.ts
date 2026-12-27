"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { backendFetch } from "@/lib/api";
import { getSession } from "@/lib/dal";
import { keputusanVerifikasiSchema } from "@/lib/schemas";
import {
  collectFieldErrors,
  resolveKomoditasSlug,
  UUID_REGEX,
  type DasborActionState,
} from "@/lib/actions/shared";

export async function prosesVerifikasiLapanganAction(input: {
  laporanId: string;
  tipe?: "lahan" | "rencana-tanam" | "laporan-hama" | "mitra";
  keputusan: "setujui" | "revisi" | "tolak";
  catatanPpl?: string;
}): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "pemantau") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message:
        "Hanya Pemantau DTPHP terverifikasi yang dapat memproses laporan lapangan.",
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

  const tipe = input.tipe ?? "lahan";
  const res = await backendFetch(
    `/api/pemantau/verifikasi/${tipe}/${parsed.data.laporanId}`,
    {
      method: "PATCH",
      token: session.accessToken,
      body: {
        keputusan: parsed.data.keputusan,
        ...(parsed.data.catatanPpl ? { catatanPpl: parsed.data.catatanPpl } : {}),
      },
    }
  );

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Memproses Verifikasi",
      message: res.message,
      fieldErrors: res.fieldErrors,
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
      "Perubahan status verifikasi tersimpan di sistem Tanaruva dan langsung memperbarui Peta Pangan.",
  };
}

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
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya Pemantau yang dapat mengatur kuota aman.",
    };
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
      message:
        "Pastikan batas kuota aman (10–5.000 ha) dan alasan kalibrasi terisi.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const res = await backendFetch(
    `/api/pemantau/kuota-aman/${encodeURIComponent(parsed.data.kecamatanId)}`,
    {
      method: "PATCH",
      token: session.accessToken,
      body: {
        batasAmanBaruHa: parsed.data.kuotaAmanBaruHa,
        alasanKalibrasi: parsed.data.alasanKalibrasi,
      },
    }
  );

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Memperbarui Kuota Aman",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/pemantau/kuota-aman");
  revalidatePath("/dasbor/pemantau");
  revalidatePath("/peta-pangan");
  revalidatePath("/peta-pangan/tabel");

  return {
    status: "success",
    title: "Kuota Aman Wilayah Diperbarui",
    message: `Kuota aman ${parsed.data.komoditas} Kec. ${parsed.data.kecamatanNama} ditetapkan menjadi ${parsed.data.kuotaAmanBaruHa.toLocaleString("id-ID")} ha dan tercatat di riwayat kalibrasi.`,
    data: {
      kecamatanId: parsed.data.kecamatanId,
      kuotaAmanBaruHa: parsed.data.kuotaAmanBaruHa,
    },
  };
}

const panduanPustakaSchema = z.object({
  editingSlug: z.string().trim().optional(),
  judul: z.string().trim().min(6, "Judul panduan minimal 6 karakter.").max(160),
  kategori: z.string().trim().min(2, "Pilih kategori panduan."),
  komoditas: z.string().trim().min(2, "Pilih komoditas rujukan."),
  ringkasan: z
    .string()
    .trim()
    .min(12, "Ringkasan panduan minimal 12 karakter.")
    .max(400),
  isiUtama: z
    .string()
    .trim()
    .min(20, "Tuliskan langkah praktis minimal 20 karakter."),
});

export async function simpanPanduanPustakaAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "pemantau") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya Pemantau DTPHP yang dapat mengelola Pustaka Tani.",
    };
  }

  const parsed = panduanPustakaSchema.safeParse({
    editingSlug: String(formData.get("editingSlug") ?? "").trim() || undefined,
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
      message:
        "Pastikan judul, komoditas, ringkasan, dan langkah budidaya terisi lengkap.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const langkah = parsed.data.isiUtama
    .split(/\r?\n/)
    .map((line) => line.replace(/^\d+\.\s*/, "").trim())
    .filter((line) => line.length >= 3);

  const isEdit = Boolean(parsed.data.editingSlug);
  const endpoint = isEdit
    ? `/api/pustaka-tani/${encodeURIComponent(parsed.data.editingSlug!)}`
    : "/api/pustaka-tani";

  const res = await backendFetch<{
    id: string;
    slug: string;
    judul: string;
    kategori: string;
    komoditas: string;
    ringkasan: string;
    status: string;
  }>(endpoint, {
    method: isEdit ? "PATCH" : "POST",
    token: session.accessToken,
    body: {
      judul: parsed.data.judul,
      kategori: parsed.data.kategori,
      komoditasId: resolveKomoditasSlug(parsed.data.komoditas),
      komoditasNama: parsed.data.komoditas,
      ringkasan: parsed.data.ringkasan,
      bagian: [
        {
          judul: "1. Panduan Praktis Lapangan",
          ...(langkah.length > 1
            ? { langkah }
            : { paragraf: parsed.data.isiUtama }),
        },
      ],
      status: "terbit",
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Menyimpan Panduan",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/pemantau/pustaka-tani");
  revalidatePath("/pustaka-tani");
  revalidatePath(`/pustaka-tani/${res.data.slug}`);

  return {
    status: "success",
    title: "Panduan Pustaka Tani Disimpan",
    message: `“${res.data.judul}” berhasil disimpan di server dan siap dibaca petani di web Pustaka Tani.`,
    data: {
      id: res.data.id,
      slug: res.data.slug,
      judul: res.data.judul,
      kategori: res.data.kategori,
      komoditas: res.data.komoditas,
      ringkasan: res.data.ringkasan,
    },
  };
}

export async function terbitkanPanduanPustakaAction(
  slug: string
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "pemantau") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya Pemantau DTPHP yang dapat menerbitkan panduan.",
    };
  }

  const res = await backendFetch(`/api/pustaka-tani/${encodeURIComponent(slug)}`, {
    method: "PATCH",
    token: session.accessToken,
    body: { status: "terbit" },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Menerbitkan Panduan",
      message: res.message,
    };
  }

  revalidatePath("/dasbor/pemantau/pustaka-tani");
  revalidatePath("/pustaka-tani");

  return {
    status: "success",
    title: "Panduan Resmi Diterbitkan",
    message: "Panduan kini tampil langsung pada halaman publik Pustaka Tani.",
  };
}

export async function prosesSaranPenyaluranAction(input: {
  id: string;
  status: "usulan" | "disetujui" | "dicatat" | "selesai";
  catatanArahan?: string;
}): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "pemantau") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya Pemantau DTPHP yang dapat memproses saran penyaluran.",
    };
  }

  if (!UUID_REGEX.test(input.id)) {
    return {
      status: "error",
      title: "ID Tidak Valid",
      message: "Data saran penyaluran tidak valid.",
    };
  }

  const res = await backendFetch(`/api/pemantau/saran-penyaluran/${input.id}`, {
    method: "PATCH",
    token: session.accessToken,
    body: {
      status: input.status,
      ...(input.catatanArahan ? { catatanArahan: input.catatanArahan } : {}),
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Memperbarui Saran Penyaluran",
      message: res.message,
    };
  }

  revalidatePath("/dasbor/pemantau");

  return {
    status: "success",
    title: "Arahan Penyaluran Diperbarui",
    message: `Status saran penyaluran surplus berhasil diubah menjadi "${input.status}".`,
  };
}

export async function terbitkanKodeInstansiAction(input: {
  kode?: string;
  instansi: string;
  kuotaMaks: number;
}): Promise<DasborActionState> {
  const session = await getSession();
  if (
    !session ||
    session.role !== "pemantau" ||
    !session.profile.canManageKodeInstansi
  ) {
    return {
      status: "error",
      title: "Akses Terbatas",
      message:
        "Pengelolaan Kode Instansi hanya dapat diakses oleh akun Pemantau Utama.",
    };
  }

  const instansi = input.instansi.trim();
  if (instansi.length < 4) {
    return {
      status: "error",
      title: "Periksa Nama Instansi",
      message: "Nama unit/BPP minimal 4 karakter.",
    };
  }

  const res = await backendFetch<{
    kode: string;
    instansi: string;
    kuotaMaks: number;
    terpakai: number;
    sisaKuota: number;
    isActive: boolean;
    createdAt: string;
  }>("/api/pemantau/kode-instansi", {
    method: "POST",
    token: session.accessToken,
    body: {
      ...(input.kode?.trim() ? { kode: input.kode.trim().toUpperCase() } : {}),
      instansi,
      kuotaMaks: input.kuotaMaks,
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Menerbitkan Kode",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/pemantau/verifikasi");

  return {
    status: "success",
    title: "Kode Instansi Diterbitkan",
    message: `Kode ${res.data.kode} untuk ${res.data.instansi} siap dibagikan ke petugas PPL.`,
    data: res.data,
  };
}

export async function ubahStatusKodeInstansiAction(input: {
  kode: string;
  isActive: boolean;
}): Promise<DasborActionState> {
  const session = await getSession();
  if (
    !session ||
    session.role !== "pemantau" ||
    !session.profile.canManageKodeInstansi
  ) {
    return {
      status: "error",
      title: "Akses Terbatas",
      message:
        "Pengelolaan Kode Instansi hanya dapat diakses oleh akun Pemantau Utama.",
    };
  }

  const res = await backendFetch<{
    kode: string;
    isActive: boolean;
  }>(`/api/pemantau/kode-instansi/${encodeURIComponent(input.kode)}/status`, {
    method: "PATCH",
    token: session.accessToken,
    body: { isActive: input.isActive },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Memperbarui Status Kode",
      message: res.message,
    };
  }

  revalidatePath("/dasbor/pemantau/verifikasi");

  return {
    status: "success",
    title: res.data.isActive
      ? "Kode Instansi Diaktifkan"
      : "Kode Instansi Dinonaktifkan",
    message: res.data.isActive
      ? `Kode ${res.data.kode} kini dapat digunakan kembali untuk onboarding PPL.`
      : `Kode ${res.data.kode} tidak dapat digunakan lagi oleh pendaftar baru.`,
    data: res.data,
  };
}
