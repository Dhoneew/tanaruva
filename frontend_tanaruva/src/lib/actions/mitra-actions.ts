"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { backendFetch } from "@/lib/api";
import { getSession } from "@/lib/dal";
import { formatAngkaId } from "@/lib/domain";
import { pembatalanKesepakatanSchema } from "@/lib/schemas";
import {
  collectFieldErrors,
  resolveKecamatanSlug,
  resolveKomoditasSlug,
  UUID_REGEX,
  type DasborActionState,
} from "@/lib/actions/shared";

const kebutuhanPratanamSchema = z.object({
  id: z.string().trim().optional(),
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

  const isEdit = Boolean(parsed.data.id && UUID_REGEX.test(parsed.data.id));
  const endpoint = isEdit
    ? `/api/mitra-serap/kebutuhan/${parsed.data.id}`
    : "/api/mitra-serap/kebutuhan";

  const res = await backendFetch<{ id: string }>(endpoint, {
    method: isEdit ? "PATCH" : "POST",
    token: session.accessToken,
    body: {
      komoditasId: resolveKomoditasSlug(parsed.data.komoditas),
      kecamatanPrioritasId: resolveKecamatanSlug(parsed.data.wilayahPrioritas),
      wilayahPrioritas: parsed.data.wilayahPrioritas,
      grade: parsed.data.grade,
      volumeTon: parsed.data.volumeTon,
      hargaTargetPerKg: parsed.data.hargaTargetPerKg,
      periodeKirim: parsed.data.periodeKirim,
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Menyimpan Kebutuhan",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/mitra/kebutuhan");
  revalidatePath("/dasbor/mitra");

  return {
    status: "success",
    title: isEdit
      ? "Kebutuhan Pratanam Diperbarui"
      : "Kebutuhan Pratanam Dipublikasikan",
    message: `Target serapan ${parsed.data.komoditas} ${formatAngkaId(parsed.data.volumeTon, 1)} ton telah tersimpan di server untuk petani di ${parsed.data.wilayahPrioritas}.`,
    data: { id: res.data.id },
  };
}

const ajukanTawaranSchema = z.object({
  panenId: z.string().regex(UUID_REGEX, "ID penawaran panen tidak valid."),
  volumeTawaranTon: z
    .number({ error: "Masukkan volume tawaran dalam ton." })
    .min(0.1, "Volume tawaran minimal 0,1 ton.")
    .max(500, "Volume tawaran maksimal 500 ton."),
  hargaTawaranPerKg: z
    .number({ error: "Masukkan harga tawaran per kg." })
    .int("Harga harus bilangan bulat.")
    .min(500, "Harga tawaran minimal Rp500/kg."),
  catatanPengiriman: z.string().trim().max(400).optional(),
});

export async function ajukanTawaranMitraAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "mitra_serap") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya akun Mitra Serap yang dapat mengajukan tawaran pembelian.",
    };
  }

  const parsed = ajukanTawaranSchema.safeParse({
    panenId: String(formData.get("panenId") ?? "").trim(),
    volumeTawaranTon: Number(
      String(formData.get("volumeTawaranTon") ?? "0").replace(",", ".")
    ),
    hargaTawaranPerKg: Number(
      String(formData.get("hargaTawaranPerKg") ?? "0").replace(/[^\d]/g, "")
    ),
    catatanPengiriman: String(formData.get("catatanPengiriman") ?? "").trim(),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Periksa Data Tawaran",
      message:
        parsed.error.issues[0]?.message ??
        "Pastikan volume tawaran dan harga per kg valid.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const res = await backendFetch<{ id: string }>("/api/mitra-serap/kesepakatan", {
    method: "POST",
    token: session.accessToken,
    body: parsed.data,
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Mengirim Tawaran",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/mitra");
  revalidatePath("/dasbor/mitra/kesepakatan");
  revalidatePath("/dasbor/petani/kelola-panen");

  return {
    status: "success",
    title: "Tawaran Pembelian Terkirim ke Petani",
    message: `Tawaran ${formatAngkaId(parsed.data.volumeTawaranTon, 1)} ton seharga Rp${parsed.data.hargaTawaranPerKg.toLocaleString("id-ID")}/kg masuk ke menu Kelola Panen petani.`,
    data: { id: res.data.id },
  };
}

export async function selesaikanKesepakatanMitraAction(
  kesepakatanId: string
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "mitra_serap") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya Mitra Serap yang dapat menandai serah terima selesai.",
    };
  }

  if (!UUID_REGEX.test(kesepakatanId)) {
    return {
      status: "error",
      title: "ID Tidak Valid",
      message: "Kesepakatan yang dipilih tidak valid.",
    };
  }

  const res = await backendFetch(
    `/api/mitra-serap/kesepakatan/${kesepakatanId}/selesai`,
    {
      method: "PATCH",
      token: session.accessToken,
    }
  );

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Menyelesaikan Kesepakatan",
      message: res.message,
    };
  }

  revalidatePath("/dasbor/mitra/kesepakatan");
  revalidatePath("/dasbor/mitra");
  revalidatePath("/dasbor/mitra/profil");

  return {
    status: "success",
    title: "Serah Terima Ditandai Selesai",
    message:
      "Status kesepakatan berhasil diperbarui menjadi Selesai dan petani telah menerima notifikasi.",
  };
}

export async function batalkanKesepakatanMitraAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "mitra_serap") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Perlu akun Mitra Serap.",
    };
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
      message:
        "Pilih kategori alasan dan tulis penjelasan minimal 10 karakter agar stok petani tercatat rapi.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const res = await backendFetch(
    `/api/mitra-serap/kesepakatan/${parsed.data.kesepakatanId}/batal`,
    {
      method: "PATCH",
      token: session.accessToken,
      body: {
        alasan: parsed.data.alasan,
        penjelasanSingkat: parsed.data.penjelasanSingkat,
      },
    }
  );

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Membatalkan Kesepakatan",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/mitra/kesepakatan");
  revalidatePath("/dasbor/mitra");

  return {
    status: "success",
    title: "Kesepakatan Dibatalkan dengan Catatan",
    message: res.message,
  };
}

const profilMitraSchema = z.object({
  nama: z.string().trim().min(3, "Nama usaha minimal 3 karakter.").max(80),
  organisasi: z
    .string()
    .trim()
    .min(2, "Kategori usaha minimal 2 karakter.")
    .max(160),
  wilayah: z.string().trim().min(2, "Wilayah operasi wajib diisi.").max(160),
  whatsapp: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp pengadaan minimal 9 digit.")
    .max(32),
});

export async function simpanProfilMitraAction(
  _prevState: DasborActionState,
  formData: FormData
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "mitra_serap") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Perlu akun Mitra Serap aktif.",
    };
  }

  const parsed = profilMitraSchema.safeParse({
    nama: String(formData.get("nama") ?? ""),
    organisasi: String(formData.get("organisasi") ?? ""),
    wilayah: String(formData.get("wilayah") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Perbaikan Profil Usaha",
      message:
        parsed.error.issues[0]?.message ??
        "Periksa kembali data usaha dan WhatsApp pengadaan Anda.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const res = await backendFetch("/api/auth/profile", {
    method: "PATCH",
    token: session.accessToken,
    body: {
      namaLengkap: parsed.data.nama,
      organisasi: parsed.data.organisasi,
      kecamatanId: resolveKecamatanSlug(parsed.data.wilayah),
      wilayah: parsed.data.wilayah,
      whatsapp: parsed.data.whatsapp,
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Menyimpan Profil Usaha",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/mitra/profil");
  revalidatePath("/dasbor/mitra", "layout");

  return {
    status: "success",
    title: "Profil Usaha Tersimpan",
    message:
      "Data usaha, wilayah serapan, dan WhatsApp pengadaan berhasil diperbarui di sistem Tanaruva.",
  };
}

export async function ajukanHapusAkunMitraAction(
  _kesepakatanAktifDiterima: number
): Promise<DasborActionState> {
  void _kesepakatanAktifDiterima;
  const session = await getSession();
  if (!session || session.role !== "mitra_serap") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Perlu akun Mitra Serap.",
    };
  }

  const res = await backendFetch("/api/auth/account", {
    method: "DELETE",
    token: session.accessToken,
    body: { konfirmasiFrasa: "HAPUS AKUN" },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Penghapusan Akun Ditolak",
      message: res.message,
    };
  }

  return {
    status: "success",
    title: "Pengajuan Penghapusan Akun Dicatat",
    message:
      "Akun dinonaktifkan dengan aman karena tidak ada kesepakatan aktif yang terkunci.",
  };
}
