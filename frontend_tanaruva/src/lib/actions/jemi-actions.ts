"use server";

import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api";
import { getSession } from "@/lib/dal";
import {
  resolveKecamatanSlug,
  resolveKomoditasSlug,
  UUID_REGEX,
  type DasborActionState,
} from "@/lib/actions/shared";

export interface JemiChatActionResult {
  ok: boolean;
  text: string;
  steps?: string[];
}

export interface AnalisisDaunActionResult {
  ok: boolean;
  diagnosis: string;
  tingkatKeyakinan: string;
  langkahDisarankan: string[];
  sumberAnalisis?: "gemini-vision" | "agronomi-wilayah";
  message?: string;
}

export async function tanyaJemiAction(
  pertanyaan: string
): Promise<JemiChatActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      text: "Sesi Anda telah berakhir. Silakan masuk kembali untuk menggunakan Asisten Jemi.",
    };
  }

  const clean = pertanyaan.trim();
  const lower = clean.toLowerCase();
  const komoditasId = /cabai|bawang|kubis|kentang|tomat|jagung|padi/.test(lower)
    ? resolveKomoditasSlug(lower)
    : undefined;
  const kecamatanId = resolveKecamatanSlug(
    /pujon|poncokusumo|dau|tumpang|singosari|kepanjen|wajak|gondanglegi|lawang/.test(
      lower
    )
      ? lower
      : session.profile.wilayah
  );
  const luasMatch = clean.match(/(\d+(?:[.,]\d+)?)\s*ha/i);
  const luasLahanHa = luasMatch?.[1]
    ? Number(luasMatch[1].replace(",", "."))
    : undefined;

  const res = await backendFetch<{
    ringkasanJawaban: string;
    langkahDisarankan: string[];
  }>("/api/jemi/rekomendasi", {
    method: "POST",
    token: session.accessToken,
    timeoutMs: 20000,
    body: {
      pertanyaan: clean,
      kecamatanId,
      ...(komoditasId ? { komoditasId } : {}),
      ...(luasLahanHa && luasLahanHa >= 0.05 && luasLahanHa <= 50
        ? { luasLahanHa }
        : {}),
    },
  });

  if (!res.ok) {
    return { ok: false, text: res.message };
  }

  return {
    ok: true,
    text: res.data.ringkasanJawaban,
    steps: res.data.langkahDisarankan,
  };
}

export async function analisisFotoDaunAction(input: {
  uploadedFileId?: string;
  fotoUrl: string;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
  komoditas?: string;
  catatanPetani?: string;
}): Promise<AnalisisDaunActionResult> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return {
      ok: false,
      diagnosis: "",
      tingkatKeyakinan: "",
      langkahDisarankan: [],
      message: "Masuk sebagai Petani untuk menganalisis foto daun.",
    };
  }

  const res = await backendFetch<{
    diagnosis: string;
    tingkatKeyakinan: string;
    langkahDisarankan: string[];
    sumberAnalisis: "gemini-vision" | "agronomi-wilayah";
  }>("/api/jemi/analisis-daun", {
    method: "POST",
    token: session.accessToken,
    timeoutMs: 22000,
    body: {
      ...(input.uploadedFileId && UUID_REGEX.test(input.uploadedFileId)
        ? { uploadedFileId: input.uploadedFileId }
        : {}),
      fotoUrl: input.fotoUrl,
      ...(input.mimeType ? { mimeType: input.mimeType } : {}),
      ...(input.komoditas ? { komoditas: input.komoditas } : {}),
      ...(input.catatanPetani ? { catatanPetani: input.catatanPetani } : {}),
    },
  });

  if (!res.ok) {
    return {
      ok: false,
      diagnosis: "",
      tingkatKeyakinan: "",
      langkahDisarankan: [],
      message: res.message,
    };
  }

  return {
    ok: true,
    diagnosis: res.data.diagnosis,
    tingkatKeyakinan: res.data.tingkatKeyakinan,
    langkahDisarankan: res.data.langkahDisarankan,
    sumberAnalisis: res.data.sumberAnalisis,
  };
}

export async function eskalasiLaporanHamaAction(input: {
  uploadedFileId?: string;
  fotoUrl: string;
  komoditas: string;
  diagnosis: string;
  tingkatKeyakinan?: string;
  rekomendasi?: string[];
  catatanPetani?: string;
}): Promise<DasborActionState> {
  const session = await getSession();
  if (!session || session.role !== "petani") {
    return {
      status: "error",
      title: "Akses Ditolak",
      message: "Masuk sebagai Petani untuk mengirim laporan ke PPL.",
    };
  }

  const res = await backendFetch<{ id: string }>("/api/jemi/laporan-hama", {
    method: "POST",
    token: session.accessToken,
    body: {
      ...(input.uploadedFileId && UUID_REGEX.test(input.uploadedFileId)
        ? { uploadedFileId: input.uploadedFileId }
        : {}),
      fotoUrl: input.fotoUrl,
      komoditas: input.komoditas,
      diagnosis: input.diagnosis,
      ...(input.tingkatKeyakinan
        ? { tingkatKeyakinan: input.tingkatKeyakinan }
        : {}),
      ...(input.rekomendasi ? { rekomendasi: input.rekomendasi } : {}),
      ...(input.catatanPetani ? { catatanPetani: input.catatanPetani } : {}),
    },
  });

  if (!res.ok) {
    return {
      status: "error",
      title: "Gagal Mengirim ke PPL",
      message: res.message,
    };
  }

  revalidatePath("/dasbor/pemantau/verifikasi");
  revalidatePath("/dasbor/pemantau");

  return {
    status: "success",
    title: "Laporan Foto Daun Masuk Antrean PPL",
    message:
      "Foto daun dan ringkasan gejala telah disimpan di sistem Tanaruva dan masuk ke antrean Verifikasi Lapangan Pemantau DTPHP.",
    data: { id: res.data.id },
  };
}
