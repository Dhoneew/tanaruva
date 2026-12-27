import { query } from "../config/db";
import { logger } from "../config/logger";
import type { AuthenticatedUser } from "../types/express";
import {
  detectPromptInjection,
  getCachedAiReply,
  sanitizeAiUserText,
  setCachedAiReply,
} from "../utils/aiGuard";
import { hitungSimulasiKuota } from "../utils/quota";
import { toNumber } from "../utils/response";
import type {
  AnalisisDaunBody,
  CreateLaporanHamaBody,
  JemiRekomendasiBody,
} from "../validators/jemi.validator";
import {
  analyzeLeafPhotoWithGemini,
  generateJemiReplyWithAI,
} from "./gemini.service";
import { notifyAllPemantauSafe } from "./notification.service";
import { getLiveWeatherForKecamatan } from "./weather.service";

export async function listJemiChatHistory(userId: string) {
  const res = await query<{
    id: string;
    sender: "user" | "jemi";
    pesan: string;
    langkah_json: string[];
    kategori: string;
    created_at: Date | string;
  }>(
    `SELECT id, sender, pesan, langkah_json, kategori, created_at
     FROM (
       SELECT id, sender, pesan, langkah_json, kategori, created_at
       FROM jemi_chat_messages
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 30
     ) recent
     ORDER BY created_at ASC`,
    [userId]
  );

  return res.rows.map((r) => ({
    id: r.id,
    sender: r.sender,
    text: r.pesan,
    steps: Array.isArray(r.langkah_json) ? r.langkah_json : [],
    kategori: r.kategori,
    createdAt: r.created_at,
  }));
}

/**
 * Layanan Asisten Jemi — menggabungkan data aktual PostgreSQL + Open-Meteo + Gemini API
 * (dengan fallback agronomi deterministik bila GEMINI_API_KEY belum diisi) serta menyimpan
 * riwayat obrolan persisten di tabel jemi_chat_messages.
 */
export async function generateJemiRekomendasi(
  user: AuthenticatedUser,
  input: JemiRekomendasiBody
) {
  const sanitizedPertanyaan = sanitizeAiUserText(input.pertanyaan, 400);
  const sanitizedGejala = input.gejalaDaun
    ? sanitizeAiUserText(input.gejalaDaun, 250)
    : undefined;
  const lowerQ = `${sanitizedPertanyaan} ${sanitizedGejala ?? ""}`.toLowerCase();

  let kecamatanId = input.kecamatanId;
  if (!kecamatanId) {
    const userRes = await query<{ kecamatan_id: string | null }>(
      "SELECT kecamatan_id FROM users WHERE id = $1",
      [user.id]
    );
    kecamatanId = userRes.rows[0]?.kecamatan_id ?? "pujon";
  }

  // Mitigasi AI 1: Tolak percobaan prompt injection / eksfiltrasi sistem tanpa membakar kuota API
  if (
    detectPromptInjection(input.pertanyaan) ||
    (input.gejalaDaun ? detectPromptInjection(input.gejalaDaun) : false)
  ) {
    logger.warn(
      { userId: user.id, kecamatanId },
      "Percobaan prompt injection diblokir oleh guardrail Jemi"
    );
    const cuaca = await getLiveWeatherForKecamatan(kecamatanId);
    const ringkasanJawaban =
      "Maaf, Jemi hanya melayani konsultasi pertanian Kabupaten Malang seperti simulasi kuota tanam, peluang komoditas, cuaca lahan, dan perawatan tanaman.";
    const langkahDisarankan = [
      "Tanyakan status kuota komoditas di kecamatan Anda sebelum mulai tanam.",
      "Konsultasikan gejala daun atau gunakan tombol Periksa Foto Daun di Klinik Tanaman.",
      "Cek kebutuhan pratanam Mitra Serap untuk menyelaraskan jadwal panen.",
    ];
    return {
      asisten: "Jemi Tanaruva",
      sumber: "guardrail" as const,
      konteks: {
        kecamatanId,
        kecamatan: cuaca.kecamatanNama,
        peranPengguna: user.role,
        kategoriAnalisis: "guardrail",
        cuaca,
      },
      ringkasanJawaban,
      simulasiKuota: null,
      rekomendasiKomoditasAman: [],
      kebutuhanMitraTerkait: [],
      langkahDisarankan,
      rujukanPustaka: [],
    };
  }

  const [kecRes, kuotaRes, kebutuhanRes, pustakaRes, cuaca] = await Promise.all([
    query<{
      id: string;
      nama: string;
      status_zona: string;
      rasio_kuota_persen: string;
      status_neraca: string;
      saran_distribusi: string;
    }>(
      `SELECT id, nama, status_zona, rasio_kuota_persen, status_neraca, saran_distribusi
       FROM kecamatan WHERE id = $1`,
      [kecamatanId]
    ),
    query<{
      id: string;
      komoditas_id: string;
      komoditas_nama: string;
      luas_aktif_ha: string;
      batas_aman_ha: string;
      status_zona: string;
      permintaan_mitra_ton: string;
      siklus_panen_hari: number;
      harga_acuan_per_kg: number;
    }>(
      `SELECT kk.id, kk.komoditas_id, kom.nama AS komoditas_nama,
              kk.luas_aktif_ha, kk.batas_aman_ha, kk.status_zona,
              kk.permintaan_mitra_ton, kom.siklus_panen_hari, kom.harga_acuan_per_kg
       FROM kuota_komoditas kk
       JOIN komoditas kom ON kom.id = kk.komoditas_id
       WHERE kk.kecamatan_id = $1
       ORDER BY kk.status_zona ASC, kk.permintaan_mitra_ton DESC`,
      [kecamatanId]
    ),
    query<{
      komoditas_nama: string;
      volume_ton: string;
      harga_target_per_kg: number;
      wilayah_prioritas: string;
    }>(
      `SELECT kom.nama AS komoditas_nama, ks.volume_ton, ks.harga_target_per_kg, ks.wilayah_prioritas
       FROM kebutuhan_serap ks
       JOIN komoditas kom ON kom.id = ks.komoditas_id
       WHERE ks.status = 'aktif'
       ORDER BY ks.volume_ton DESC
       LIMIT 3`
    ),
    query<{ slug: string; judul: string; kategori: string }>(
      `SELECT slug, judul, kategori
       FROM pustaka_tani
       WHERE status = 'terbit'
       ORDER BY published_at DESC
       LIMIT 3`
    ),
    getLiveWeatherForKecamatan(kecamatanId),
  ]);

  const kec = kecRes.rows[0];
  const namaKecamatan = kec?.nama ?? "Kabupaten Malang";
  const kuotaList = kuotaRes.rows;

  const isKlinikDaun =
    Boolean(input.gejalaDaun) ||
    /daun|bercak|layu|hama|kuning|ulat|thrips|jamur|busuk/.test(lowerQ);

  let simulasiTerkait: ReturnType<typeof hitungSimulasiKuota> | null = null;
  let komoditasTargetNama: string | null = null;

  if (input.komoditasId) {
    const matched = kuotaList.find((k) => k.komoditas_id === input.komoditasId);
    if (matched) {
      komoditasTargetNama = matched.komoditas_nama;
      simulasiTerkait = hitungSimulasiKuota(
        toNumber(matched.luas_aktif_ha),
        toNumber(matched.batas_aman_ha),
        input.luasLahanHa ?? 0.35
      );
    }
  }

  const komoditasAman = kuotaList
    .filter((k) => k.status_zona === "aman")
    .map((k) => {
      const batas = toNumber(k.batas_aman_ha);
      const aktif = toNumber(k.luas_aktif_ha);
      const rasio = batas > 0 ? Number(((aktif / batas) * 100).toFixed(1)) : 0;
      return {
        komoditasId: k.komoditas_id,
        komoditas: k.komoditas_nama,
        rasioKuotaPersen: rasio,
        statusZona: k.status_zona,
        permintaanMitraTon: toNumber(k.permintaan_mitra_ton),
        siklusPanenHari: k.siklus_panen_hari,
        hargaAcuanPerKg: k.harga_acuan_per_kg,
      };
    });

  // Coba Gemini API terlebih dahulu dengan grounding data PostgreSQL aktual
  const konteksPrompt = [
    `Kecamatan: ${namaKecamatan} (status zona: ${kec?.status_zona ?? "aman"}, neraca: ${kec?.status_neraca ?? "seimbang"})`,
    `Cuaca aktual: ${cuaca.suhuC}°C, kelembapan ${cuaca.kelembapanRh}%, kondisi ${cuaca.kondisi}`,
    `Kuota komoditas kecamatan: ${kuotaList
      .map(
        (k) =>
          `${k.komoditas_nama} (${toNumber(k.luas_aktif_ha)}/${toNumber(k.batas_aman_ha)} ha, zona ${k.status_zona}, permintaan mitra ${toNumber(k.permintaan_mitra_ton)} ton)`
      )
      .join("; ")}`,
    simulasiTerkait && komoditasTargetNama
      ? `Simulasi tanam ${komoditasTargetNama}: sesudah ${simulasiTerkait.luasSesudahHa}/${simulasiTerkait.batasAmanHa} ha (${simulasiTerkait.rasioSesudahPersen}%, zona ${simulasiTerkait.statusSesudah})`
      : "",
    `Kebutuhan mitra aktif Malang Raya: ${kebutuhanRes.rows
      .map(
        (k) =>
          `${k.komoditas_nama} ${toNumber(k.volume_ton)} ton (target Rp${k.harga_target_per_kg.toLocaleString("id-ID")}/kg di ${k.wilayah_prioritas})`
      )
      .join("; ")}`,
  ]
    .filter(Boolean)
    .join("\n");

  const cacheKey = `jemi:${kecamatanId}:${input.komoditasId ?? ""}:${lowerQ}`;
  const cachedReply = getCachedAiReply<{
    ringkasanJawaban: string;
    langkahDisarankan: string[];
    provider: "groq" | "gemini";
  }>(cacheKey);

  const aiReply =
    cachedReply ??
    (await generateJemiReplyWithAI(sanitizedPertanyaan, konteksPrompt));

  if (aiReply && !cachedReply) {
    setCachedAiReply(cacheKey, {
      ringkasanJawaban: aiReply.ringkasanJawaban,
      langkahDisarankan: aiReply.langkahDisarankan,
      provider: aiReply.provider,
    });
  }

  let ringkasanJawaban: string;
  let langkahDisarankan: string[];
  let sumber: "groq" | "gemini" | "agronomi-lokal" = "agronomi-lokal";

  if (aiReply) {
    ringkasanJawaban = aiReply.ringkasanJawaban;
    langkahDisarankan = aiReply.langkahDisarankan;
    sumber = aiReply.provider;
  } else if (isKlinikDaun) {
    ringkasanJawaban = `Berdasarkan gejala daun yang dilaporkan di Kec. ${namaKecamatan} (cuaca ${cuaca.suhuC}°C, kelembapan ${cuaca.kelembapanRh}%), indikasi awal mengarah pada stres kelembapan atau serangan bercak daun / thrips. Lakukan sanitasi daun terinfeksi dan cek drainase bedengan segera.`;
    langkahDisarankan = [
      "Pangkas daun dengan bercak pekat pada pagi hari dan kumpulkan di luar petak lahan.",
      "Pastikan tinggi bedengan 30–35 cm dengan saluran air lancar agar tidak tergenang.",
      "Pasang perangkap likat kuning dan pertimbangkan pengendalian hayati Trichoderma.",
      "Unggah foto daun lewat Periksa Foto Daun lalu kirim ke PPL bila meluas di atas 20% petak.",
    ];
  } else if (simulasiTerkait && simulasiTerkait.melewatiZonaMerah && komoditasTargetNama) {
    const topAlt = komoditasAman[0];
    ringkasanJawaban = `Peringatan Zona Merah: menambah ${input.luasLahanHa ?? 0.35} ha ${komoditasTargetNama} di Kec. ${namaKecamatan} mendorong rasio kuota ke ${simulasiTerkait.rasioSesudahPersen}% (${simulasiTerkait.luasSesudahHa}/${simulasiTerkait.batasAmanHa} ha). ${topAlt ? `Sebaiknya alihkan ke ${topAlt.komoditas} yang masih Zona Hijau (${topAlt.rasioKuotaPersen}%) dengan permintaan mitra ${topAlt.permintaanMitraTon} ton.` : "Pertimbangkan rotasi ke komoditas Zona Hijau di wilayah Anda."}`;
    langkahDisarankan = [
      `Hindari menambah tanam ${komoditasTargetNama} pada periode ini agar harga panen terjaga.`,
      ...(topAlt
        ? [
            `Pilih alternatif ${topAlt.komoditas} (siklus ${topAlt.siklusPanenHari} hari, acuan Rp${topAlt.hargaAcuanPerKg.toLocaleString("id-ID")}/kg).`,
          ]
        : []),
      "Buka Perencana Tanam untuk mengunci jadwal rotasi pada petak lahan aktif Anda.",
    ];
  } else {
    const topAlt = komoditasAman[0];
    ringkasanJawaban = `Kondisi Kec. ${namaKecamatan} saat ini berstatus zona ${kec?.status_zona ?? "aman"} dengan neraca pangan ${kec?.status_neraca ?? "seimbang"} (cuaca ${cuaca.suhuC}°C, ${cuaca.kondisi}). ${topAlt ? `Peluang terbaik saat ini adalah ${topAlt.komoditas} (kuota ${topAlt.rasioKuotaPersen}%, permintaan mitra ${topAlt.permintaanMitraTon} ton).` : "Cek Peta Pangan untuk memilih komoditas dengan ruang kuota paling longgar."}`;
    langkahDisarankan = [
      "Cek simulasi kuota komoditas di menu Perencana Tanam sebelum membeli bibit.",
      "Cocokkan jadwal estimasi panen dengan daftar Kebutuhan Pratanam Mitra Serap Malang Raya.",
      kec?.saran_distribusi ?? "Pantau pembaruan harian Peta Pangan Kabupaten Malang.",
    ];
  }

  const kategoriAnalisis = isKlinikDaun ? "klinik_tanaman" : "perencanaan_tanam";

  // Simpan riwayat obrolan secara persisten di PostgreSQL
  await query(
    `INSERT INTO jemi_chat_messages (user_id, sender, pesan, langkah_json, kategori)
     VALUES ($1, 'user', $2, '[]'::jsonb, $3),
            ($1, 'jemi', $4, $5::jsonb, $3)`,
    [
      user.id,
      sanitizedPertanyaan || input.pertanyaan,
      kategoriAnalisis,
      ringkasanJawaban,
      JSON.stringify(langkahDisarankan),
    ]
  );

  return {
    asisten: "Jemi Tanaruva",
    sumber,
    konteks: {
      kecamatanId,
      kecamatan: namaKecamatan,
      peranPengguna: user.role,
      kategoriAnalisis,
      cuaca,
    },
    ringkasanJawaban,
    simulasiKuota: simulasiTerkait,
    rekomendasiKomoditasAman: komoditasAman.slice(0, 3),
    kebutuhanMitraTerkait: kebutuhanRes.rows.map((k) => ({
      komoditas: k.komoditas_nama,
      volumeTon: toNumber(k.volume_ton),
      hargaTargetPerKg: k.harga_target_per_kg,
      wilayahPrioritas: k.wilayah_prioritas,
    })),
    langkahDisarankan,
    rujukanPustaka: pustakaRes.rows,
  };
}

/**
 * Analisis foto daun (Gemini Vision bila GEMINI_API_KEY aktif, atau analisis agronomi berbasis cuaca wilayah).
 */
export async function analisisFotoDaun(user: AuthenticatedUser, input: AnalisisDaunBody) {
  const userRes = await query<{ kecamatan_id: string | null }>(
    "SELECT kecamatan_id FROM users WHERE id = $1",
    [user.id]
  );
  const kecamatanId = userRes.rows[0]?.kecamatan_id ?? "pujon";
  const cuaca = await getLiveWeatherForKecamatan(kecamatanId);
  const komoditas = input.komoditas ?? "Kentang / Hortikultura";

  const geminiResult = await analyzeLeafPhotoWithGemini({
    fotoUrl: input.fotoUrl,
    mimeType: input.mimeType ?? "image/jpeg",
    komoditas,
    kecamatan: cuaca.kecamatanNama,
    suhuC: cuaca.suhuC,
    kelembapanRh: cuaca.kelembapanRh,
    ...(input.catatanPetani ? { catatanPetani: input.catatanPetani } : {}),
  });

  if (geminiResult) {
    return {
      ...geminiResult,
      kecamatanId,
      kecamatan: cuaca.kecamatanNama,
      cuaca,
      sumberAnalisis: "gemini-vision" as const,
    };
  }

  // Fallback agronomi kontekstual (berbasis komoditas + kelembapan aktual Open-Meteo)
  const lowerKom = komoditas.toLowerCase();
  const highHumidity = cuaca.kelembapanRh >= 78;

  if (lowerKom.includes("cabai")) {
    return {
      diagnosis: highHumidity
        ? "Risiko Bercak Daun Cercospora & Antraknosa Cabai"
        : "Indikasi Serangan Hama Thrips / Kutu Daun Cabai",
      tingkatKeyakinan: `Analisis Agronomi Wilayah · ${cuaca.kecamatanNama} (${cuaca.suhuC}°C, ${cuaca.kelembapanRh}% RH)`,
      langkahDisarankan: [
        "Pangkas daun terinfeksi berat pada pagi hari dan kumpulkan di luar petak.",
        highHumidity
          ? "Perlebar jarak guludan dan pastikan drainase lancar agar kelembapan tajuk turun."
          : "Pasang perangkap likat kuning di tepi bedengan dan semprot ekstrak nimba di bawah daun.",
        "Kirim foto ke PPL bila gejala menyebar lebih dari 20% populasi tanaman.",
      ],
      kecamatanId,
      kecamatan: cuaca.kecamatanNama,
      cuaca,
      sumberAnalisis: "agronomi-wilayah" as const,
    };
  }

  if (lowerKom.includes("kubis")) {
    return {
      diagnosis: "Indikasi Serangan Ulat Krop (Plutella) / Busuk Hitam Daun Kubis",
      tingkatKeyakinan: `Analisis Agronomi Wilayah · ${cuaca.kecamatanNama} (${cuaca.suhuC}°C, ${cuaca.kelembapanRh}% RH)`,
      langkahDisarankan: [
        "Periksa sisi bawah helai daun muda setiap 3 hari dan pungut telur/larva secara mekanis.",
        "Gunakan agen hayati Bacillus thuringiensis sesuai dosis anjuran di sore hari.",
        "Kirim foto ke PPL kecamatan untuk konfirmasi lapangan bila krop mulai membusuk.",
      ],
      kecamatanId,
      kecamatan: cuaca.kecamatanNama,
      cuaca,
      sumberAnalisis: "agronomi-wilayah" as const,
    };
  }

  return {
    diagnosis: highHumidity
      ? `Indikasi Awal Busuk Daun (Phytophthora) pada ${komoditas}`
      : `Indikasi Bercak Kering / Stres Hara pada ${komoditas}`,
    tingkatKeyakinan: `Analisis Agronomi Wilayah · ${cuaca.kecamatanNama} (${cuaca.suhuC}°C, ${cuaca.kelembapanRh}% RH)`,
    langkahDisarankan: [
      "Pangkas helai daun berbercak cokelat lalu keluarkan dari area bedengan.",
      "Perbaiki saluran drainase guludan sebelum hujan sore untuk menekan kelembapan.",
      "Eskalasikan laporan foto ini ke PPL kecamatan agar ditinjau di antrean verifikasi lapangan.",
    ],
    kecamatanId,
    kecamatan: cuaca.kecamatanNama,
    cuaca,
    sumberAnalisis: "agronomi-wilayah" as const,
  };
}

/**
 * Eskalasi laporan foto daun ke antrean Verifikasi Lapangan PPL Pemantau (persisten di PostgreSQL).
 */
export async function createLaporanHamaPpl(
  user: AuthenticatedUser,
  input: CreateLaporanHamaBody
) {
  const userRes = await query<{ kecamatan_id: string | null; nama_lengkap: string }>(
    "SELECT kecamatan_id, nama_lengkap FROM users WHERE id = $1",
    [user.id]
  );
  const kecamatanId = userRes.rows[0]?.kecamatan_id ?? "pujon";
  const petaniNama = userRes.rows[0]?.nama_lengkap ?? user.namaLengkap;

  const inserted = await query<{ id: string; created_at: Date | string }>(
    `INSERT INTO laporan_hama (
       user_id, lahan_id, kecamatan_id, uploaded_file_id, foto_url,
       komoditas, diagnosis, tingkat_keyakinan, rekomendasi_json,
       catatan_petani, status_verifikasi
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, 'menunggu')
     RETURNING id, created_at`,
    [
      user.id,
      input.lahanId ?? null,
      kecamatanId,
      input.uploadedFileId ?? null,
      input.fotoUrl,
      input.komoditas,
      input.diagnosis,
      input.tingkatKeyakinan ?? "",
      JSON.stringify(input.rekomendasi ?? []),
      input.catatanPetani ?? "",
    ]
  );

  const row = inserted.rows[0];
  if (!row) {
    throw new Error("Gagal menyimpan laporan eskalasi hama ke PPL.");
  }

  void notifyAllPemantauSafe({
    kategori: "verifikasi",
    badge: "Laporan Hama",
    badgeTone: "penuh",
    judul: `Eskalasi Foto Daun: ${input.komoditas} (${petaniNama})`,
    deskripsi: `${input.diagnosis}. Menunggu peninjauan PPL di antrean Verifikasi Lapangan.`,
    primaryLabel: "Buka Verifikasi",
    primaryHref: "/dasbor/pemantau/verifikasi",
  });

  return {
    id: row.id,
    kecamatanId,
    statusVerifikasi: "menunggu",
    createdAt: row.created_at,
  };
}
