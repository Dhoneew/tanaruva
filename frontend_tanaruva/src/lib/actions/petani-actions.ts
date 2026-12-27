"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { backendFetch } from "@/lib/api";
import { getSession } from "@/lib/dal";
import { formatAngkaId } from "@/lib/domain";
import { penawaranPanenSchema } from "@/lib/schemas";
import {
  collectFieldErrors,
  resolveKecamatanSlug,
  resolveKomoditasSlug,
  todayIsoDate,
  UUID_REGEX,
  type DasborActionState,
} from "@/lib/actions/shared";

const formRencanaTanamSchema = z
  .object({
    lahanId: z.string().trim().optional(),
    lahanNama: z.string().trim().min(2, "Pilih petak lahan terdaftar."),
    komoditasId: z.string().trim().min(2, "Pilih komoditas rencana tanam."),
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
    lahanId: String(formData.get("lahanId") ?? "").trim() || undefined,
    lahanNama: String(formData.get("lahanNama") ?? ""),
    komoditasId: String(formData.get("komoditasId") ?? "pujon-kubis"),
    luasHa: Number(String(formData.get("luasHa") ?? "0").replace(",", ".")),
    tanggalPanen: String(formData.get("tanggalPanen") ?? ""),
  });

  if (!parsed.success) {
    return {
      status: "error",
      title: "Perlu Perbaikan Data",
      message:
        "Periksa kembali luas lahan (0,05–50 ha) dan tanggal panen (minimal 14 hari).",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  let targetLahanId =
    parsed.data.lahanId && UUID_REGEX.test(parsed.data.lahanId)
      ? parsed.data.lahanId
      : "";

  if (!targetLahanId) {
    const lahanListRes = await backendFetch<
      { id: string; namaPetak: string; sisaLuasHa: number }[]
    >("/api/lahan", { token: session.accessToken });

    if (lahanListRes.ok && lahanListRes.data.length > 0) {
      const byName = lahanListRes.data.find((l) =>
        parsed.data.lahanNama
          .toLowerCase()
          .includes(l.namaPetak.toLowerCase())
      );
      targetLahanId =
        byName?.id ??
        lahanListRes.data.find((l) => l.sisaLuasHa >= parsed.data.luasHa)?.id ??
        lahanListRes.data[0].id;
    }
  }

  if (!targetLahanId) {
    return {
      status: "error",
      title: "Petak Lahan Belum Tersedia",
      message: "Tambahkan minimal satu petak lahan terlebih dahulu di menu Lahan.",
    };
  }

  const komoditasSlug = resolveKomoditasSlug(parsed.data.komoditasId);
  const res = await backendFetch<{
    id: string;
    komoditas: string;
    namaPetak: string;
    luasTanamHa: number;
  }>("/api/rencana-tanam", {
    method: "POST",
    token: session.accessToken,
    body: {
      lahanId: targetLahanId,
      komoditasId: komoditasSlug,
      luasTanamHa: parsed.data.luasHa,
      tanggalTanam: todayIsoDate(),
      estimasiPanenTanggal: parsed.data.tanggalPanen,
    },
  });

  if (!res.ok) {
    const isRedZone = res.code === "QUOTA_RED_ZONE_EXCEEDED";
    return {
      status: "error",
      title: isRedZone
        ? "Aksi Ditolak: Batas Kuota Zona Merah Tercapai"
        : "Gagal Menyimpan Rencana Tanam",
      message: res.message,
      fieldErrors: isRedZone
        ? {
            komoditasId:
              "Kuota komoditas ini melewati ambang 95% (Zona Merah).",
          }
        : res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/petani");
  revalidatePath("/dasbor/petani/perencana-tanam");
  revalidatePath("/dasbor/petani/lahan");
  revalidatePath("/peta-pangan");

  return {
    status: "success",
    title: "Rencana Tanam & Kuota Diperbarui",
    message: `${res.data.komoditas} ${formatAngkaId(res.data.luasTanamHa)} ha di ${res.data.namaPetak} berhasil dicatat di sistem Tanaruva dan kuota wilayah telah diperbarui.`,
  };
}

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
    String(formData.get("stokTersediaTon") ?? "50").replace(",", ".")
  );
  const volumeTon = Number(
    String(formData.get("volumeTon") ?? "0").replace(",", ".")
  );
  const rawHargaDigits = String(formData.get("hargaPerKg") ?? "").replace(
    /[^\d]/g,
    ""
  );
  const hargaPerKg = rawHargaDigits ? Number(rawHargaDigits) : 0;

  const parsed = penawaranPanenSchema.safeParse({
    komoditas: String(formData.get("komoditas") ?? ""),
    grade: String(formData.get("grade") ?? "A"),
    volumeTon,
    hargaPerKg,
    tanggalPanen: String(formData.get("tanggalPanen") ?? ""),
  });

  if (!parsed.success) {
    const fieldErrors = collectFieldErrors(parsed.error);
    const firstErr = Object.values(fieldErrors)[0];
    return {
      status: "error",
      title: "Perlu Perbaikan Data",
      message:
        firstErr ??
        "Pastikan volume, harga per kg, dan tanggal panen (minimal 14 hari) sudah sesuai.",
      fieldErrors,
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

  const res = await backendFetch<{
    id: string;
    komoditas: string;
    grade: string;
    volumeTon: number;
    hargaPerKg: number;
    tanggalPanen: string;
  }>("/api/panen", {
    method: "POST",
    token: session.accessToken,
    body: {
      kecamatanId: resolveKecamatanSlug(session.profile.wilayah),
      komoditasId: resolveKomoditasSlug(parsed.data.komoditas),
      grade: parsed.data.grade,
      estimasiStokTon: stokTersediaTon,
      volumeTon: parsed.data.volumeTon,
      hargaPerKg: parsed.data.hargaPerKg,
      tanggalPanen: parsed.data.tanggalPanen,
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Mempublikasikan Panen",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/petani/kelola-panen");
  revalidatePath("/dasbor/mitra");

  return {
    status: "success",
    title: "Penawaran Panen Dipublikasikan",
    message: `${res.data.komoditas} Grade ${res.data.grade} (${formatAngkaId(res.data.volumeTon, 1)} ton) tersimpan di server dan tampil bagi Mitra Serap Malang Raya.`,
    data: {
      id: res.data.id,
      komoditas: res.data.komoditas,
      grade: res.data.grade,
      volumeTon: res.data.volumeTon,
      hargaPerKg: res.data.hargaPerKg,
      tanggalPanen: String(res.data.tanggalPanen).slice(0, 10),
    },
  };
}

export async function batalkanPenawaranAction(
  penawaranId: string
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Perlu sesi Petani aktif.",
    };
  }
  if (!UUID_REGEX.test(penawaranId)) {
    return {
      status: "error",
      title: "Data Tidak Valid",
      message: "ID penawaran panen tidak valid.",
    };
  }

  const res = await backendFetch(`/api/panen/${penawaranId}`, {
    method: "DELETE",
    token: session.accessToken,
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Membatalkan Penawaran",
      message: res.message,
    };
  }

  revalidatePath("/dasbor/petani/kelola-panen");
  revalidatePath("/dasbor/mitra");

  return {
    status: "success",
    title: "Penawaran Panen Dibatalkan",
    message: res.message,
  };
}

export async function responTawaranMitraAction(
  tawaranId: string,
  keputusan: "terima" | "tolak"
): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Perlu sesi Petani aktif.",
    };
  }

  if (!UUID_REGEX.test(tawaranId)) {
    return {
      status: "error",
      title: "Data Tidak Valid",
      message: "ID tawaran mitra tidak valid.",
    };
  }

  const res = await backendFetch(`/api/panen/tawaran/${tawaranId}/respon`, {
    method: "PATCH",
    token: session.accessToken,
    body: { keputusan },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Memproses Tawaran",
      message: res.message,
    };
  }

  revalidatePath("/dasbor/petani/kelola-panen");
  revalidatePath("/dasbor/mitra/kesepakatan");

  return {
    status: "success",
    title:
      keputusan === "terima"
        ? "Tawaran Mitra Serap Diterima"
        : "Tawaran Mitra Ditolak",
    message: res.message,
  };
}

const formLahanSchema = z.object({
  editingId: z.string().trim().optional(),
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
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Hanya akun Petani yang dapat mengelola lahan.",
    };
  }

  const parsed = formLahanSchema.safeParse({
    editingId: String(formData.get("editingId") ?? "").trim() || undefined,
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
      message:
        "Pastikan nama petak, desa, dan luas lahan (0,05–50 ha) terisi benar.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const isEdit = Boolean(
    parsed.data.editingId && UUID_REGEX.test(parsed.data.editingId)
  );
  const endpoint = isEdit ? `/api/lahan/${parsed.data.editingId}` : "/api/lahan";

  const res = await backendFetch<{
    id: string;
    namaPetak: string;
    kecamatan: string;
    desaBlok: string;
    luasHa: number;
    komoditasAktif: string;
    statusVerifikasi: string;
  }>(endpoint, {
    method: isEdit ? "PATCH" : "POST",
    token: session.accessToken,
    body: {
      namaPetak: parsed.data.namaPetak,
      kecamatanId: resolveKecamatanSlug(parsed.data.kecamatan),
      desaBlok: parsed.data.desaBlok,
      luasHa: parsed.data.luasHa,
      komoditasAktif: parsed.data.komoditasAktif,
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Menyimpan Lahan",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/petani/lahan");
  revalidatePath("/dasbor/petani");
  revalidatePath("/dasbor/petani/perencana-tanam");

  return {
    status: "success",
    title: isEdit ? "Data Petak Lahan Diperbarui" : "Data Petak Lahan Disimpan",
    message: res.message,
    data: {
      id: res.data.id,
      namaPetak: res.data.namaPetak,
      kecamatan: res.data.kecamatan,
      desaBlok: res.data.desaBlok,
      luasHa: res.data.luasHa,
      komoditasAktif: res.data.komoditasAktif,
    },
  };
}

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
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Perlu akun Petani.",
    };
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
      message:
        "Periksa kembali nama lengkap, Gapoktan, dan nomor WhatsApp aktif.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const kecId = resolveKecamatanSlug(parsed.data.kecamatan);
  const res = await backendFetch("/api/auth/profile", {
    method: "PATCH",
    token: session.accessToken,
    body: {
      namaLengkap: parsed.data.nama,
      organisasi: parsed.data.gapoktan,
      kecamatanId: kecId,
      wilayah: parsed.data.kecamatan,
      whatsapp: parsed.data.whatsapp,
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Memperbarui Profil",
      message: res.message,
      fieldErrors: res.fieldErrors,
    };
  }

  revalidatePath("/dasbor/petani/profil");
  revalidatePath("/dasbor/petani", "layout");

  return {
    status: "success",
    title: "Profil Petani Diperbarui",
    message:
      "Pengaturan profil dan penyamaran nomor WhatsApp publik berhasil disimpan ke server.",
  };
}

export async function ambilKuotaKecamatanAction(kecamatanId: string) {
  const cleanId = kecamatanId.trim().toLowerCase();
  if (!cleanId) return [];

  const res = await backendFetch<{
    kuotaSebaran: {
      id: string;
      kecamatan: string;
      kodePos?: string;
      komoditas: string;
      luasAktifHa: number;
      batasAmanHa: number;
      luasTerverifikasiHa: number;
      luasMenungguVerifikasiHa: number;
      statusZona: "aman" | "waspada" | "penuh" | "netral";
      statusNeraca?: "surplus" | "seimbang" | "defisit" | "netral";
      permintaanMitraTon?: number;
    }[];
  }>(`/api/peta-pangan/komoditas?kecamatanId=${encodeURIComponent(cleanId)}`);

  if (!res.ok || !Array.isArray(res.data?.kuotaSebaran)) return [];

  return res.data.kuotaSebaran.map((k) => ({
    id: k.id,
    kecamatan: k.kecamatan,
    kodePos: k.kodePos ?? "",
    komoditas: k.komoditas,
    luasAktifHa: k.luasAktifHa,
    batasAmanHa: k.batasAmanHa,
    luasTerverifikasiHa: k.luasTerverifikasiHa,
    luasMenungguVerifikasiHa: k.luasMenungguVerifikasiHa,
    statusZona: k.statusZona,
    statusNeraca: k.statusNeraca ?? ("seimbang" as const),
    permintaanMitraTon: k.permintaanMitraTon ?? 0,
  }));
}
