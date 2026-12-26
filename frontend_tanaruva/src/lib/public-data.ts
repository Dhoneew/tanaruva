import type { NeracaStatus, ZoneStatus } from "@/lib/mock-data";

export interface KecamatanPanganData {
  id: string;
  nama: string;
  kodePos: string;
  klaster: string;
  desaContoh: string;
  komoditasUtama: string;
  luasAktifHa: number;
  kuotaAmanHa: number;
  terverifikasiHa: number;
  menungguVerifikasiHa: number;
  jumlahRencanaAktif: number;
  rasioKuotaPersen: number;
  statusZona: ZoneStatus;
  produksiTon: number;
  kebutuhanTon: number;
  selisihNeracaTon: number;
  rasioNeracaPersen: number;
  statusNeraca: NeracaStatus;
  saranDistribusi: string;
  hasDataDasar: boolean;
  diperbarui: string;
  alternatifAman: {
    komoditas: string;
    detail: string;
    skor: number;
  }[];
}

export interface PanduanPustaka {
  slug: string;
  judul: string;
  ringkasan: string;
  kategori:
    | "Budidaya"
    | "Pemilihan Bibit"
    | "Persiapan Lahan"
    | "Pemupukan"
    | "Pascapanen"
    | "Penyimpanan"
    | "Pengolahan Hasil";
  komoditas: string;
  badgeLabel: string;
  waktuBaca: string;
  diperbarui: string;
  siklusPanen: string;
  ketinggian: string;
  kuotaReferensi: string;
  hargaAcuan: string;
  lokasiFoto: string;
  gambar: string;
  petaQuery: string;
  bagian: {
    judul: string;
    paragraf?: string;
    langkah?: string[];
  }[];
}

export const KOMODITAS_FILTER_OPTIONS = [
  "Cabai Rawit",
  "Bawang Merah",
  "Kubis Dataran Tinggi",
  "Kentang Dataran Tinggi",
  "Tomat Rotasi",
  "Jagung Pipilan",
  "Padi Sawah",
] as const;

export const PERIODE_OPTIONS = [
  "Desember 2026",
  "Januari 2027",
  "Februari 2027",
] as const;

/**
 * Dataset lengkap 33 Kecamatan Kabupaten Malang:
 * Selaras 100% dengan angka FigCraft pada Poncokusumo (104%), Pujon (42% / 84% Bawang Merah / 94,9% Cabai),
 * Dau (84%), Tumpang (82%), Singosari (78%), Wajak (67%), Gondanglegi (61%), Kepanjen (54% & Neraca Defisit 74%),
 * serta Tirtoyudo (edge case data dasar belum tersedia).
 */
export const KECAMATAN_MALANG_33: KecamatanPanganData[] = [
  {
    id: "poncokusumo",
    nama: "Poncokusumo",
    kodePos: "65157",
    klaster: "Lereng Timur",
    desaContoh: "Desa Gubugklakah, Blok Timur",
    komoditasUtama: "Cabai Rawit",
    luasAktifHa: 364,
    kuotaAmanHa: 350,
    terverifikasiHa: 312,
    menungguVerifikasiHa: 52,
    jumlahRencanaAktif: 47,
    rasioKuotaPersen: 104,
    statusZona: "penuh",
    produksiTon: 980,
    kebutuhanTon: 765,
    selisihNeracaTon: 215,
    rasioNeracaPersen: 128,
    statusNeraca: "surplus",
    saranDistribusi:
      "Surplus Poncokusumo +215 ton siap diarahkan ke wilayah Singosari dan Lawang.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Kubis Dataran Tinggi",
        detail: "Kuota aman 42%, panen 75 hari, mitra butuh 42 ton",
        skor: 91,
      },
      {
        komoditas: "Kentang Dataran Tinggi",
        detail: "Kuota aman 58%, panen 100 hari, mitra butuh 35 ton",
        skor: 86,
      },
      {
        komoditas: "Tomat Rotasi",
        detail: "Kuota aman 61%, panen 80 hari, acuan Rp13.993/kg",
        skor: 82,
      },
    ],
  },
  {
    id: "dau",
    nama: "Dau",
    kodePos: "65151",
    klaster: "Lereng Barat",
    desaContoh: "Desa Petungsewu, Blok Lereng",
    komoditasUtama: "Tomat Rotasi",
    luasAktifHa: 120,
    kuotaAmanHa: 250,
    terverifikasiHa: 108,
    menungguVerifikasiHa: 12,
    jumlahRencanaAktif: 29,
    rasioKuotaPersen: 84,
    statusZona: "waspada",
    produksiTon: 410,
    kebutuhanTon: 390,
    selisihNeracaTon: 20,
    rasioNeracaPersen: 105,
    statusNeraca: "seimbang",
    saranDistribusi:
      "Pasokan Dau seimbang untuk kebutuhan pasar lokal Malang Barat dan Batu.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Kubis Dataran Tinggi",
        detail: "Kuota aman 46%, panen 75 hari, mitra butuh 24 ton",
        skor: 89,
      },
      {
        komoditas: "Bawang Merah",
        detail: "Kuota aman 62%, panen 65 hari, acuan Rp26.400/kg",
        skor: 84,
      },
      {
        komoditas: "Kentang Dataran Tinggi",
        detail: "Kuota aman 55%, panen 100 hari, mitra butuh 19 ton",
        skor: 80,
      },
    ],
  },
  {
    id: "tumpang",
    nama: "Tumpang",
    kodePos: "65156",
    klaster: "Lereng Timur",
    desaContoh: "Desa Duwet Krajan, Blok Utara",
    komoditasUtama: "Cabai Rawit",
    luasAktifHa: 205,
    kuotaAmanHa: 250,
    terverifikasiHa: 184,
    menungguVerifikasiHa: 21,
    jumlahRencanaAktif: 34,
    rasioKuotaPersen: 82,
    statusZona: "waspada",
    produksiTon: 560,
    kebutuhanTon: 490,
    selisihNeracaTon: 70,
    rasioNeracaPersen: 114,
    statusNeraca: "surplus",
    saranDistribusi:
      "Surplus Tumpang +70 ton mendukung pasokan harian Pasar Gadang.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Tomat Rotasi",
        detail: "Kuota aman 54%, panen 80 hari, mitra butuh 28 ton",
        skor: 88,
      },
      {
        komoditas: "Kubis Dataran Tinggi",
        detail: "Kuota aman 49%, panen 75 hari, acuan Rp13.094/kg",
        skor: 85,
      },
      {
        komoditas: "Jagung Pipilan",
        detail: "Kuota aman 58%, panen 105 hari, mitra butuh 40 ton",
        skor: 81,
      },
    ],
  },
  {
    id: "singosari",
    nama: "Singosari",
    kodePos: "65153",
    klaster: "Malang Utara",
    desaContoh: "Desa Toyomarto, Blok Sawah",
    komoditasUtama: "Bawang Merah",
    luasAktifHa: 195,
    kuotaAmanHa: 250,
    terverifikasiHa: 172,
    menungguVerifikasiHa: 23,
    jumlahRencanaAktif: 31,
    rasioKuotaPersen: 78,
    statusZona: "waspada",
    produksiTon: 315,
    kebutuhanTon: 390,
    selisihNeracaTon: -75,
    rasioNeracaPersen: 81,
    statusNeraca: "defisit",
    saranDistribusi:
      "Defisit Singosari -75 ton dapat ditutup dari surplus Poncokusumo dan Pujon.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Padi Sawah",
        detail: "Kuota aman 52%, panen 110 hari, serapan koperasi stabil",
        skor: 87,
      },
      {
        komoditas: "Tomat Rotasi",
        detail: "Kuota aman 60%, panen 80 hari, permintaan pasar lokal tinggi",
        skor: 83,
      },
      {
        komoditas: "Jagung Pipilan",
        detail: "Kuota aman 56%, panen 105 hari, mitra pakan butuh 30 ton",
        skor: 80,
      },
    ],
  },
  {
    id: "wajak",
    nama: "Wajak",
    kodePos: "65173",
    klaster: "Lereng Timur",
    desaContoh: "Desa Patokpicis, Blok Selatan",
    komoditasUtama: "Kubis Dataran Tinggi",
    luasAktifHa: 201,
    kuotaAmanHa: 300,
    terverifikasiHa: 186,
    menungguVerifikasiHa: 15,
    jumlahRencanaAktif: 28,
    rasioKuotaPersen: 67,
    statusZona: "aman",
    produksiTon: 640,
    kebutuhanTon: 540,
    selisihNeracaTon: 100,
    rasioNeracaPersen: 119,
    statusNeraca: "surplus",
    saranDistribusi:
      "Surplus Wajak +100 ton direkomendasikan menyuplai Turen dan Kepanjen.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Kubis Dataran Tinggi",
        detail: "Kuota aman 45%, panen 75 hari, mitra butuh 30 ton",
        skor: 90,
      },
      {
        komoditas: "Kentang Dataran Tinggi",
        detail: "Kuota aman 51%, panen 100 hari, acuan Rp16.873/kg",
        skor: 86,
      },
      {
        komoditas: "Tomat Rotasi",
        detail: "Kuota aman 58%, panen 80 hari, mitra butuh 22 ton",
        skor: 82,
      },
    ],
  },
  {
    id: "gondanglegi",
    nama: "Gondanglegi",
    kodePos: "65174",
    klaster: "Malang Selatan",
    desaContoh: "Desa Sepanjang, Blok Timur",
    komoditasUtama: "Jagung Pipilan",
    luasAktifHa: 930,
    kuotaAmanHa: 1500,
    terverifikasiHa: 840,
    menungguVerifikasiHa: 90,
    jumlahRencanaAktif: 62,
    rasioKuotaPersen: 61,
    statusZona: "aman",
    produksiTon: 2460,
    kebutuhanTon: 1820,
    selisihNeracaTon: 640,
    rasioNeracaPersen: 135,
    statusNeraca: "surplus",
    saranDistribusi:
      "Surplus Gondanglegi +640 ton mampu menopang kebutuhan pakan dan pangan Malang Selatan.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Jagung Pipilan",
        detail: "Kuota aman 61%, panen 105 hari, mitra butuh 140 ton",
        skor: 92,
      },
      {
        komoditas: "Padi Sawah",
        detail: "Kuota aman 55%, panen 110 hari, irigasi teknis terjaga",
        skor: 88,
      },
      {
        komoditas: "Bawang Merah",
        detail: "Kuota aman 48%, panen 65 hari, permintaan pasar lokal naik",
        skor: 83,
      },
    ],
  },
  {
    id: "kepanjen",
    nama: "Kepanjen",
    kodePos: "65163",
    klaster: "Malang Tengah",
    desaContoh: "Desa Dilem, Blok Sawah Barat",
    komoditasUtama: "Bawang Merah",
    luasAktifHa: 108,
    kuotaAmanHa: 200,
    terverifikasiHa: 96,
    menungguVerifikasiHa: 12,
    jumlahRencanaAktif: 19,
    rasioKuotaPersen: 54,
    statusZona: "aman",
    produksiTon: 270,
    kebutuhanTon: 365,
    selisihNeracaTon: -95,
    rasioNeracaPersen: 74,
    statusNeraca: "defisit",
    saranDistribusi:
      "Surplus Pujon 380 ton dan Ngantang 140 ton siap menutupi defisit 95 ton di Kepanjen.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Bawang Merah",
        detail: "Kuota aman 54%, kebutuhan lokal defisit 95 ton",
        skor: 93,
      },
      {
        komoditas: "Padi Sawah",
        detail: "Kuota aman 59%, panen 110 hari, permintaan Bulog stabil",
        skor: 86,
      },
      {
        komoditas: "Tomat Rotasi",
        detail: "Kuota aman 48%, panen 80 hari, acuan Rp13.993/kg",
        skor: 84,
      },
    ],
  },
  {
    id: "pujon",
    nama: "Pujon",
    kodePos: "65391",
    klaster: "Lereng Barat",
    desaContoh: "Desa Pandesari, Blok A",
    komoditasUtama: "Bawang Merah",
    luasAktifHa: 252,
    kuotaAmanHa: 300,
    terverifikasiHa: 210,
    menungguVerifikasiHa: 42,
    jumlahRencanaAktif: 54,
    rasioKuotaPersen: 42,
    statusZona: "aman",
    produksiTon: 1280,
    kebutuhanTon: 900,
    selisihNeracaTon: 380,
    rasioNeracaPersen: 142,
    statusNeraca: "surplus",
    saranDistribusi:
      "Surplus Pujon +380 ton menjadi penyangga utama kebutuhan sayur dataran tinggi Kepanjen.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Kubis Dataran Tinggi",
        detail: "Kuota aman 42% (84 / 200 ha), mitra butuh 42 ton",
        skor: 94,
      },
      {
        komoditas: "Kentang Dataran Tinggi",
        detail: "Kuota aman 56%, panen 100 hari, acuan Rp16.873/kg",
        skor: 89,
      },
      {
        komoditas: "Tomat Rotasi",
        detail: "Kuota aman 60%, panen 80 hari, mitra butuh 25 ton",
        skor: 84,
      },
    ],
  },
  {
    id: "ngantang",
    nama: "Ngantang",
    kodePos: "65392",
    klaster: "Lereng Barat",
    desaContoh: "Desa Sumberagung, Blok Bukit",
    komoditasUtama: "Bawang Merah",
    luasAktifHa: 95,
    kuotaAmanHa: 250,
    terverifikasiHa: 84,
    menungguVerifikasiHa: 11,
    jumlahRencanaAktif: 22,
    rasioKuotaPersen: 38,
    statusZona: "aman",
    produksiTon: 620,
    kebutuhanTon: 480,
    selisihNeracaTon: 140,
    rasioNeracaPersen: 129,
    statusNeraca: "surplus",
    saranDistribusi:
      "Surplus Ngantang +140 ton melengkapi alokasi pasokan ke Kepanjen dan Malang Tengah.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      {
        komoditas: "Bawang Merah",
        detail: "Kuota aman 38%, panen 65 hari, acuan Rp26.400/kg",
        skor: 91,
      },
      {
        komoditas: "Kubis Dataran Tinggi",
        detail: "Kuota aman 41%, panen 75 hari, permintaan stabil",
        skor: 87,
      },
      {
        komoditas: "Kentang Dataran Tinggi",
        detail: "Kuota aman 49%, panen 100 hari, mitra butuh 20 ton",
        skor: 83,
      },
    ],
  },
  {
    id: "karangploso",
    nama: "Karangploso",
    kodePos: "65152",
    klaster: "Malang Utara",
    desaContoh: "Desa Tawangargo, Blok Lereng",
    komoditasUtama: "Kubis Dataran Tinggi",
    luasAktifHa: 138,
    kuotaAmanHa: 220,
    terverifikasiHa: 124,
    menungguVerifikasiHa: 14,
    jumlahRencanaAktif: 26,
    rasioKuotaPersen: 63,
    statusZona: "aman",
    produksiTon: 520,
    kebutuhanTon: 450,
    selisihNeracaTon: 70,
    rasioNeracaPersen: 116,
    statusNeraca: "surplus",
    saranDistribusi: "Surplus sayur Karangploso +70 ton menyokong wilayah Singosari.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      { komoditas: "Kubis Dataran Tinggi", detail: "Kuota aman 63%, panen 75 hari", skor: 86 },
      { komoditas: "Tomat Rotasi", detail: "Kuota aman 55%, panen 80 hari", skor: 84 },
      { komoditas: "Kentang Dataran Tinggi", detail: "Kuota aman 49%, panen 100 hari", skor: 81 },
    ],
  },
  {
    id: "lawang",
    nama: "Lawang",
    kodePos: "65211",
    klaster: "Malang Utara",
    desaContoh: "Desa Ketindan, Blok Utara",
    komoditasUtama: "Tomat Rotasi",
    luasAktifHa: 92,
    kuotaAmanHa: 160,
    terverifikasiHa: 80,
    menungguVerifikasiHa: 12,
    jumlahRencanaAktif: 17,
    rasioKuotaPersen: 58,
    statusZona: "aman",
    produksiTon: 290,
    kebutuhanTon: 372,
    selisihNeracaTon: -82,
    rasioNeracaPersen: 78,
    statusNeraca: "defisit",
    saranDistribusi:
      "Defisit Lawang -82 ton disarankan dipasok dari surplus Pujon dan Karangploso.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      { komoditas: "Tomat Rotasi", detail: "Kuota aman 58%, kebutuhan pasar lokal tinggi", skor: 89 },
      { komoditas: "Bawang Merah", detail: "Kuota aman 51%, panen 65 hari", skor: 85 },
      { komoditas: "Padi Sawah", detail: "Kuota aman 47%, panen 110 hari", skor: 82 },
    ],
  },
  {
    id: "pakis",
    nama: "Pakis",
    kodePos: "65154",
    klaster: "Malang Timur",
    desaContoh: "Desa Saptorenggo, Blok Tengah",
    komoditasUtama: "Padi Sawah",
    luasAktifHa: 280,
    kuotaAmanHa: 500,
    terverifikasiHa: 252,
    menungguVerifikasiHa: 28,
    jumlahRencanaAktif: 33,
    rasioKuotaPersen: 56,
    statusZona: "aman",
    produksiTon: 980,
    kebutuhanTon: 940,
    selisihNeracaTon: 40,
    rasioNeracaPersen: 104,
    statusNeraca: "seimbang",
    saranDistribusi: "Neraca pangan Pakis berada pada kondisi seimbang (104%).",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      { komoditas: "Padi Sawah", detail: "Kuota aman 56%, panen 110 hari", skor: 88 },
      { komoditas: "Jagung Pipilan", detail: "Kuota aman 49%, panen 105 hari", skor: 84 },
      { komoditas: "Tomat Rotasi", detail: "Kuota aman 53%, panen 80 hari", skor: 81 },
    ],
  },
  {
    id: "sumberpucung",
    nama: "Sumberpucung",
    kodePos: "65165",
    klaster: "Malang Barat Daya",
    desaContoh: "Desa Jatiguwi, Blok Irigasi",
    komoditasUtama: "Padi Sawah",
    luasAktifHa: 230,
    kuotaAmanHa: 500,
    terverifikasiHa: 210,
    menungguVerifikasiHa: 20,
    jumlahRencanaAktif: 24,
    rasioKuotaPersen: 46,
    statusZona: "aman",
    produksiTon: 890,
    kebutuhanTon: 780,
    selisihNeracaTon: 110,
    rasioNeracaPersen: 114,
    statusNeraca: "surplus",
    saranDistribusi: "Surplus padi Sumberpucung +110 ton siap serap penggilingan lokal.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      { komoditas: "Padi Sawah", detail: "Kuota aman 46%, irigasi bendungan lancar", skor: 91 },
      { komoditas: "Jagung Pipilan", detail: "Kuota aman 42%, panen 105 hari", skor: 85 },
      { komoditas: "Bawang Merah", detail: "Kuota aman 50%, panen 65 hari", skor: 82 },
    ],
  },
  {
    id: "dampit",
    nama: "Dampit",
    kodePos: "65181",
    klaster: "Malang Tenggara",
    desaContoh: "Desa Pamotan, Blok Perbukitan",
    komoditasUtama: "Jagung Pipilan",
    luasAktifHa: 472,
    kuotaAmanHa: 800,
    terverifikasiHa: 430,
    menungguVerifikasiHa: 42,
    jumlahRencanaAktif: 38,
    rasioKuotaPersen: 59,
    statusZona: "aman",
    produksiTon: 1420,
    kebutuhanTon: 1160,
    selisihNeracaTon: 260,
    rasioNeracaPersen: 122,
    statusNeraca: "surplus",
    saranDistribusi: "Surplus jagung Dampit +260 ton siap menyokong koperasi ternak selatan.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      { komoditas: "Jagung Pipilan", detail: "Kuota aman 59%, panen 105 hari", skor: 90 },
      { komoditas: "Cabai Rawit", detail: "Kuota aman 52%, panen 90 hari", skor: 84 },
      { komoditas: "Padi Sawah", detail: "Kuota aman 48%, panen 110 hari", skor: 81 },
    ],
  },
  {
    id: "gedangan",
    nama: "Gedangan",
    kodePos: "65178",
    klaster: "Malang Selatan",
    desaContoh: "Desa Sumberejo, Blok Selatan",
    komoditasUtama: "Jagung Pipilan",
    luasAktifHa: 246,
    kuotaAmanHa: 600,
    terverifikasiHa: 222,
    menungguVerifikasiHa: 24,
    jumlahRencanaAktif: 21,
    rasioKuotaPersen: 41,
    statusZona: "aman",
    produksiTon: 760,
    kebutuhanTon: 690,
    selisihNeracaTon: 70,
    rasioNeracaPersen: 110,
    statusNeraca: "seimbang",
    saranDistribusi: "Kondisi pasokan Gedangan seimbang dengan ruang tanam masih longgar.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      { komoditas: "Jagung Pipilan", detail: "Kuota aman 41%, lahan tegalan luas", skor: 89 },
      { komoditas: "Padi Sawah", detail: "Kuota aman 39%, panen 110 hari", skor: 84 },
      { komoditas: "Cabai Rawit", detail: "Kuota aman 44%, panen 90 hari", skor: 80 },
    ],
  },
  {
    id: "donomulyo",
    nama: "Donomulyo",
    kodePos: "65167",
    klaster: "Malang Selatan",
    desaContoh: "Desa Kedungsalam, Blok Tegalan",
    komoditasUtama: "Jagung Pipilan",
    luasAktifHa: 198,
    kuotaAmanHa: 600,
    terverifikasiHa: 175,
    menungguVerifikasiHa: 23,
    jumlahRencanaAktif: 16,
    rasioKuotaPersen: 33,
    statusZona: "aman",
    produksiTon: 590,
    kebutuhanTon: 560,
    selisihNeracaTon: 30,
    rasioNeracaPersen: 105,
    statusNeraca: "seimbang",
    saranDistribusi: "Kapasitas tanam Donomulyo sangat aman (33%) untuk perluasan jagung.",
    hasDataDasar: true,
    diperbarui: "22 Des 2026 pukul 08.00 WIB",
    alternatifAman: [
      { komoditas: "Jagung Pipilan", detail: "Kuota aman 33%, cocok lahan tadah hujan", skor: 90 },
      { komoditas: "Bawang Merah", detail: "Kuota aman 37%, panen 65 hari", skor: 83 },
      { komoditas: "Tomat Rotasi", detail: "Kuota aman 40%, panen 80 hari", skor: 80 },
    ],
  },
  {
    id: "tirtoyudo",
    nama: "Tirtoyudo",
    kodePos: "65182",
    klaster: "Malang Tenggara",
    desaContoh: "Desa Pujiharjo, Blok Selatan",
    komoditasUtama: "Kentang Dataran Tinggi",
    luasAktifHa: 0,
    kuotaAmanHa: 0,
    terverifikasiHa: 0,
    menungguVerifikasiHa: 0,
    jumlahRencanaAktif: 0,
    rasioKuotaPersen: 0,
    statusZona: "netral",
    produksiTon: 0,
    kebutuhanTon: 0,
    selisihNeracaTon: 0,
    rasioNeracaPersen: 0,
    statusNeraca: "netral",
    saranDistribusi:
      "Data dasar wilayah sedang menunggu kalibrasi BPS dan verifikasi awal PPL.",
    hasDataDasar: false,
    diperbarui: "Menunggu kalibrasi BPS",
    alternatifAman: [
      {
        komoditas: "Jagung Pipilan",
        detail: "Rekomendasi sementara menunggu kalibrasi kuota lokal",
        skor: 78,
      },
    ],
  },
  // 16 Kecamatan lainnya agar lengkap 33 Kecamatan Kabupaten Malang
  ...(
    [
      ["ampelgading", "Ampelgading", "65183", "Malang Tenggara", "Padi Sawah", 180, 350, 51, "aman", "seimbang", 106, 28],
      ["bantur", "Bantur", "65179", "Malang Selatan", "Jagung Pipilan", 310, 500, 62, "aman", "surplus", 118, 95],
      ["bululawang", "Bululawang", "65171", "Malang Tengah", "Padi Sawah", 245, 400, 61, "aman", "seimbang", 104, 22],
      ["jabung", "Jabung", "65155", "Lereng Timur", "Cabai Rawit", 174, 220, 79, "waspada", "surplus", 116, 64],
      ["kalipare", "Kalipare", "65166", "Malang Barat Daya", "Jagung Pipilan", 270, 520, 52, "aman", "seimbang", 103, 18],
      ["kasembon", "Kasembon", "65393", "Lereng Barat", "Kubis Dataran Tinggi", 96, 200, 48, "aman", "surplus", 121, 84],
      ["kromengan", "Kromengan", "65169", "Malang Barat Daya", "Padi Sawah", 164, 300, 55, "aman", "seimbang", 108, 36],
      ["ngajum", "Ngajum", "65164", "Lereng Kawi", "Tomat Rotasi", 132, 240, 55, "aman", "seimbang", 109, 34],
      ["pagak", "Pagak", "65168", "Malang Selatan", "Jagung Pipilan", 220, 460, 48, "aman", "seimbang", 102, 12],
      ["pagelaran", "Pagelaran", "65177", "Malang Selatan", "Padi Sawah", 290, 480, 60, "aman", "surplus", 117, 88],
      ["pakisaji", "Pakisaji", "65162", "Malang Tengah", "Bawang Merah", 142, 220, 65, "aman", "defisit", 86, -42],
      ["sumbermanjing-wetan", "Sumbermanjing Wetan", "65176", "Malang Selatan", "Jagung Pipilan", 390, 700, 56, "aman", "surplus", 115, 112],
      ["tajinan", "Tajinan", "65172", "Malang Tengah", "Padi Sawah", 215, 340, 63, "aman", "seimbang", 107, 30],
      ["turen", "Turen", "65175", "Malang Tenggara", "Jagung Pipilan", 420, 650, 65, "aman", "surplus", 120, 130],
      ["wagir", "Wagir", "65158", "Lereng Kawi", "Tomat Rotasi", 156, 260, 60, "aman", "seimbang", 104, 18],
      ["wonosari", "Wonosari", "65164", "Lereng Kawi", "Kubis Dataran Tinggi", 118, 230, 51, "aman", "surplus", 113, 52],
    ] as const
  ).map(
    ([
      id,
      nama,
      kodePos,
      klaster,
      komoditasUtama,
      luasAktifHa,
      kuotaAmanHa,
      rasioKuotaPersen,
      statusZona,
      statusNeraca,
      rasioNeracaPersen,
      selisihNeracaTon,
    ]): KecamatanPanganData => {
      const terverifikasiHa = Math.round(luasAktifHa * 0.88);
      const menungguVerifikasiHa = luasAktifHa - terverifikasiHa;
      const kebutuhanTon = 480;
      const produksiTon = kebutuhanTon + selisihNeracaTon;
      return {
        id,
        nama,
        kodePos,
        klaster,
        desaContoh: `Desa Krajan, Kec. ${nama}`,
        komoditasUtama,
        luasAktifHa,
        kuotaAmanHa,
        terverifikasiHa,
        menungguVerifikasiHa,
        jumlahRencanaAktif: Math.max(12, Math.round(luasAktifHa / 10)),
        rasioKuotaPersen,
        statusZona,
        produksiTon,
        kebutuhanTon,
        selisihNeracaTon,
        rasioNeracaPersen,
        statusNeraca,
        saranDistribusi:
          statusNeraca === "defisit"
            ? `Defisit ${nama} (${selisihNeracaTon} ton) disarankan disokong dari surplus Gondanglegi dan Pujon.`
            : statusNeraca === "surplus"
            ? `Surplus ${nama} (+${selisihNeracaTon} ton) siap menyokong kecamatan berisiko defisit terdekat.`
            : `Neraca pangan ${nama} seimbang (${rasioNeracaPersen}%), pasokan lokal terjaga.`,
        hasDataDasar: true,
        diperbarui: "22 Des 2026 pukul 08.00 WIB",
        alternatifAman: [
          {
            komoditas: komoditasUtama,
            detail: `Kuota aman ${rasioKuotaPersen}%, serapan lokal stabil`,
            skor: 88,
          },
          {
            komoditas: "Kubis Dataran Tinggi",
            detail: "Kuota aman 45%, panen 75 hari",
            skor: 84,
          },
          {
            komoditas: "Tomat Rotasi",
            detail: "Kuota aman 52%, panen 80 hari",
            skor: 81,
          },
        ],
      };
    }
  ),
];

export const KATEGORI_PUSTAKA = [
  "Semua",
  "Budidaya",
  "Pemilihan Bibit",
  "Persiapan Lahan",
  "Pemupukan",
  "Pascapanen",
  "Penyimpanan",
  "Pengolahan Hasil",
] as const;

export const PANDUAN_PUSTAKA_TANI: PanduanPustaka[] = [
  {
    slug: "rotasi-kubis",
    judul: "Rotasi Kubis Dataran Tinggi Pujon & Poncokusumo",
    ringkasan:
      "Atur bedengan, jarak tanam, dan jadwal panen 75 hari untuk memutus hama.",
    kategori: "Budidaya",
    komoditas: "Kubis Dataran Tinggi",
    badgeLabel: "BUDIDAYA KUBIS",
    waktuBaca: "5 menit baca",
    diperbarui: "15 Des 2026",
    siklusPanen: "75 hari",
    ketinggian: "900–1.500 mdpl",
    kuotaReferensi: "Zona Hijau 42%",
    hargaAcuan: "Rp13.094/kg",
    lokasiFoto: "Lahan Kubis, Kec. Pujon, 1.150 mdpl",
    gambar: "/images/komoditas-kubis-kentang.jpg",
    petaQuery: "?kecamatan=pujon&komoditas=Kubis+Dataran+Tinggi",
    bagian: [
      {
        judul: "1. Mengapa Rotasi Kubis Setelah Cabai Rawit?",
        paragraf:
          "Penanaman cabai rawit berulang memicu penumpukan hama thrips dan layu bakteri, sekaligus menaikkan risiko kelebihan pasokan saat panen serentak. Kubis dari famili Brassicaceae memutus rantai hama Solanaceae dengan siklus panen cepat sekitar 75 hari.",
      },
      {
        judul: "2. Persiapan Bedengan, Jarak Tanam & Pemupukan Berimbang",
        langkah: [
          "Buat bedengan tinggi 30 cm dengan saluran air lancar menghadapi hujan Pujon.",
          "Berikan pupuk kandang matang 15 ton/ha dan kapur dolomit bila pH tanah rendah.",
          "Gunakan jarak tanam 50 × 60 cm dan pupuk susulan pada hari ke-21 dan ke-42.",
        ],
      },
      {
        judul: "3. Pascapanen & Sortasi Grade A / Grade B",
        paragraf:
          "Panen krop padat dengan menyisakan 2–3 helai daun pelindung. Pisahkan krop seragam Grade A untuk grosir dan krop ukuran kecil Grade B untuk katering serta olahan UMKM agar menekan susut hasil panen.",
      },
      {
        judul: "4. Pengendalian Hama & Jadwal Perawatan Mingguan",
        langkah: [
          "Periksa bagian bawah daun setiap 3 hari untuk mendeteksi ulat krop dan kutu daun sejak awal.",
          "Lakukan penyiangan gulma pada minggu ke-3 dan ke-5 agar kelembapan di pangkal batang tetap terjaga.",
          "Gunakan perangkap likat kuning di tepi bedengan sebelum mempertimbangkan penyemprotan pestisida nabati.",
        ],
      },
    ],
  },
  {
    slug: "bibit-bawang-merah-tahan-hujan",
    judul: "Memilih Umbi Bibit Bawang Merah Tahan Hujan",
    ringkasan:
      "Pilih varietas Bauji & Tajuk serta seleksi bibit sebelum musim hujan.",
    kategori: "Pemilihan Bibit",
    komoditas: "Bawang Merah",
    badgeLabel: "BIBIT BAWANG MERAH",
    waktuBaca: "4 menit baca",
    diperbarui: "12 Des 2026",
    siklusPanen: "65 hari",
    ketinggian: "400–1.000 mdpl",
    kuotaReferensi: "Zona Kuning 84%",
    hargaAcuan: "Rp26.400/kg",
    lokasiFoto: "Seleksi Bibit Bawang Merah, Kec. Dau",
    gambar: "/images/komoditas-bawang-merah.jpg",
    petaQuery: "?kecamatan=pujon&komoditas=Bawang+Merah",
    bagian: [
      {
        judul: "1. Kriteria Varietas Adaptif Musim Hujan Malang",
        paragraf:
          "Varietas Bauji dan Tajuk dikenal memiliki ketahanan lebih baik terhadap percikan hujan serta risiko embun tepung. Pastikan umbi bibit berasal dari panen berumur minimal 70 hari dengan masa simpan 2–3 bulan.",
      },
      {
        judul: "2. Pemeriksaan Fisik Umbi Sebelum Tanam",
        langkah: [
          "Pilih umbi padat, kulit mengilap, tidak keriput, dan bebas bercak busuk pangkal.",
          "Potong ujung umbi sekitar 1/4 bagian hanya jika tunas belum muncul merata.",
          "Taburkan fungisida hayati Trichoderma tipis-tipis untuk perlindungan awal di bedengan.",
        ],
      },
      {
        judul: "3. Pengaturan Drainase dan Mulsa",
        paragraf:
          "Tinggikan bedengan 35–40 cm dengan parit pembuangan dalam agar akar bawang tidak tergenang saat curah hujan tinggi pada Desember–Februari.",
      },
    ],
  },
  {
    slug: "sortasi-grade-cabai-rawit",
    judul: "Sortasi Grade A & Grade B untuk Tekan Susut Hasil Panen",
    ringkasan:
      "Pisahkan Grade A untuk pasar ritel dan Grade B untuk UMKM olahan.",
    kategori: "Pascapanen",
    komoditas: "Cabai Rawit",
    badgeLabel: "PASCAPANEN CABAI",
    waktuBaca: "6 menit baca",
    diperbarui: "14 Des 2026",
    siklusPanen: "90 hari",
    ketinggian: "500–1.200 mdpl",
    kuotaReferensi: "Zona Merah 104%",
    hargaAcuan: "Rp38.500/kg",
    lokasiFoto: "Sortasi Cabai Rawit, Kec. Poncokusumo",
    gambar: "/images/komoditas-cabai-rawit.jpg",
    petaQuery: "?kecamatan=poncokusumo&komoditas=Cabai+Rawit",
    bagian: [
      {
        judul: "1. Waktu Petik Terbaik untuk Daya Simpan Lebih Lama",
        paragraf:
          "Petik cabai pada pagi hari setelah embun kering (sekitar pukul 07.30–10.00 WIB) bersama tangkainya agar buah tidak cepat layu atau membusuk di dalam keranjang angkut.",
      },
      {
        judul: "2. Pembagian Mutu untuk Menjaga Harga Jual",
        langkah: [
          "Grade A: warna merah cerah merata 85–95%, panjang seragam, kulit mulus tanpa bekas tusukan lalat buah — cocok untuk pasar ritel dan grosir.",
          "Grade B: ukuran sedikit bervariasi namun tetap segar dan keras — salurkan ke mitra UMKM sambal, katering, atau industri olahan.",
          "Pisahkan segera buah berlubang atau lunak agar tidak menularkan busuk antraknosa ke seluruh keranjang.",
        ],
      },
      {
        judul: "3. Pengemasan Berventilasi Sebelum Penjemputan Mitra",
        paragraf:
          "Hindari menumpuk cabai dalam karung plastik kedap udara lebih dari 4 jam. Gunakan keranjang plastik berlubang atau karung jaring dengan alas kertas bersih.",
      },
    ],
  },
  {
    slug: "pemupukan-berimbang-padi",
    judul: "Pemupukan Berimbang Padi MT1–MT3 Kab. Malang",
    ringkasan:
      "Dosis pupuk organik dan NPK dari fase anakan hingga pengisian bulir.",
    kategori: "Pemupukan",
    komoditas: "Padi Sawah",
    badgeLabel: "PEMUPUKAN PADI",
    waktuBaca: "4 menit baca",
    diperbarui: "10 Des 2026",
    siklusPanen: "110 hari",
    ketinggian: "200–700 mdpl",
    kuotaReferensi: "Zona Hijau 56%",
    hargaAcuan: "Rp6.500/kg GKP",
    lokasiFoto: "Sawah Irigasi, Kec. Sumberpucung",
    gambar: "/images/komoditas-padi.jpg",
    petaQuery: "?kecamatan=sumberpucung&komoditas=Padi+Sawah",
    bagian: [
      {
        judul: "1. Uji Warna Daun dan Takaran Dasar",
        paragraf:
          "Pemupukan berimbang membantu mencegah tanaman rebah dan menghemat biaya produksi hingga 15%. Gunakan Bagan Warna Daun (BWD) sebelum memberi nitrogen susulan.",
      },
      {
        judul: "2. Jadwal Pemberian Pupuk Tiga Tahap",
        langkah: [
          "Umur 7–10 HST: berikan 100% pupuk organik dasar serta 50% dosis NPK majemuk.",
          "Umur 25–30 HST (anakan aktif): berikan susulan Urea sesuai pembacaan BWD.",
          "Umur 45–50 HST (primordia): lengkapi sisa NPK dan kalium untuk pengisian bulir bernas.",
        ],
      },
    ],
  },
  {
    slug: "pengeringan-penyimpanan-jagung",
    judul: "Pengeringan & Penyimpanan Jagung Kadar Air 14%",
    ringkasan:
      "Mencegah jamur aflatoksin pada stok surplus jagung pipilan di Gondanglegi dan Turen.",
    kategori: "Penyimpanan",
    komoditas: "Jagung Pipilan",
    badgeLabel: "PENYIMPANAN JAGUNG",
    waktuBaca: "5 menit baca",
    diperbarui: "11 Des 2026",
    siklusPanen: "105 hari",
    ketinggian: "300–650 mdpl",
    kuotaReferensi: "Zona Hijau 61%",
    hargaAcuan: "Rp5.400/kg",
    lokasiFoto: "Sentra Jagung, Kec. Gondanglegi",
    gambar: "/images/komoditas-jagung-teras.jpg",
    petaQuery: "?kecamatan=gondanglegi&komoditas=Jagung+Pipilan",
    bagian: [
      {
        judul: "1. Menurunkan Kadar Air Secara Bertahap",
        paragraf:
          "Jagung pipilan yang disimpan di atas kadar air 16% rentan ditumbuhi jamur Aspergillus penghasil aflatoksin. Jemur di atas terpal bersih setebal 5–7 cm dan balik setiap 2 jam hingga kadar air mencapai 14%.",
      },
      {
        judul: "2. Tata Ruang Gudang Kering dan Sirkulasi Udara",
        langkah: [
          "Susun karung di atas palet kayu setinggi minimal 15 cm dari lantai semen.",
          "Beri jarak minimal 50 cm antara tumpukan karung dan dinding gudang.",
          "Periksa suhu karung dan tanda serangga bubuk setiap 7 hari sekali.",
        ],
      },
    ],
  },
  {
    slug: "nilai-tambah-kentang-grade-b",
    judul: "Nilai Tambah Kentang Grade B untuk Mitra Olahan",
    ringkasan:
      "Standar cuci, sortir ukuran, dan pasokan kentang untuk UMKM keripik.",
    kategori: "Pengolahan Hasil",
    komoditas: "Kentang Dataran Tinggi",
    badgeLabel: "OLAHAN KENTANG",
    waktuBaca: "5 menit baca",
    diperbarui: "16 Des 2026",
    siklusPanen: "100 hari",
    ketinggian: "1.000–1.600 mdpl",
    kuotaReferensi: "Zona Hijau 56%",
    hargaAcuan: "Rp16.873/kg",
    lokasiFoto: "Panen Kentang Granola, Kec. Pujon",
    gambar: "/images/pustaka-sortasi.jpg",
    petaQuery: "?kecamatan=pujon&komoditas=Kentang+Dataran+Tinggi",
    bagian: [
      {
        judul: "1. Peluang Serapan UMKM Malang Raya",
        paragraf:
          "Kentang berukuran sedang atau memiliki sedikit goresan kulit saat panen tetap bernilai tinggi bagi pengolah keripik dan perkedel beku di Malang Raya asalkan disortir bersih sejak di kebun.",
      },
      {
        judul: "2. Standar Pembersihan dan Pengemasan",
        langkah: [
          "Angin-anginkan umbi di tempat teduh selama 24 jam agar kulit mengeras dan tanah mudah rontok.",
          "Pisahkan umbi yang menghijau karena paparan matahari langsung.",
          "Catat estimasi volume Grade B secara terpisah di fitur Kelola Panen agar mitra olahan bisa menawar langsung.",
        ],
      },
    ],
  },
];

export const KOMODITAS_SOROTAN_BERANDA = [
  {
    nama: "Padi",
    keterangan: "Pasokan stabil di Gondanglegi",
    capBg: "bg-lime",
    titleColor: "text-ink",
    subColor: "text-forest",
    offsetClass: "lg:pt-0",
    gambar: "/images/komoditas-padi.jpg",
    href: "/peta-pangan?kecamatan=gondanglegi&komoditas=Padi+Sawah",
  },
  {
    nama: "Bawang Merah",
    keterangan: "Permintaan tinggi di Pujon",
    capBg: "bg-lime",
    titleColor: "text-ink",
    subColor: "text-[#4B3D00]",
    offsetClass: "lg:pt-6",
    gambar: "/images/komoditas-bawang-merah.jpg",
    href: "/peta-pangan?kecamatan=pujon&komoditas=Bawang+Merah",
  },
  {
    nama: "Cabai Rawit",
    keterangan: "Kuota padat di Poncokusumo",
    capBg: "bg-[#FFE6E0]",
    titleColor: "text-penuh-text",
    subColor: "text-penuh-text",
    offsetClass: "lg:pt-12",
    gambar: "/images/komoditas-cabai-rawit.jpg",
    href: "/peta-pangan?kecamatan=poncokusumo&komoditas=Cabai+Rawit",
  },
  {
    nama: "Kubis",
    keterangan: "Ruang tanam aman di Dau",
    capBg: "bg-sage",
    titleColor: "text-ink",
    subColor: "text-forest",
    offsetClass: "lg:pt-6",
    gambar: "/images/komoditas-kubis-kentang.jpg",
    href: "/peta-pangan?kecamatan=dau&komoditas=Kubis+Dataran+Tinggi",
  },
  {
    nama: "Kentang",
    keterangan: "Dicari mitra di Lawang",
    capBg: "bg-[#FFF1AA]",
    titleColor: "text-ink",
    subColor: "text-[#5C4B00]",
    offsetClass: "lg:pt-0",
    gambar: "/images/komoditas-kentang.jpg",
    href: "/peta-pangan?kecamatan=lawang&komoditas=Kentang+Dataran+Tinggi",
  },
] as const;

export const GALERI_LAPANGAN_MALANG = {
  colA: [
    {
      wilayah: "Pujon",
      judul: "Inspeksi Lahan Pagi",
      heightClass: "h-[320px] sm:h-[410px]",
      gambar: "/images/galeri-pujon.jpg",
    },
    {
      wilayah: "Dau",
      judul: "Hasil Panen Sayur Segar",
      heightClass: "h-[240px] sm:h-[260px]",
      gambar: "/images/galeri-dau.jpg",
    },
  ],
  colB: [
    {
      wilayah: "Lereng Arjuno",
      judul: "Terasering 33 Kecamatan",
      heightClass: "h-[280px] sm:h-[340px]",
      gambar: "/images/galeri-arjuno.jpg",
    },
    {
      wilayah: "Pasar Gadang",
      judul: "Sortasi Keranjang Mitra Serap",
      heightClass: "h-[260px] sm:h-[320px]",
      gambar: "/images/galeri-gadang.jpg",
    },
  ],
  colC: [
    {
      wilayah: "Poncokusumo",
      judul: "Sayuran Muda Lereng",
      heightClass: "h-[250px] sm:h-[290px]",
      gambar: "/images/galeri-poncokusumo.jpg",
    },
    {
      wilayah: "Wajak",
      judul: "Rotasi Kubis dan Kentang",
      heightClass: "h-[300px] sm:h-[370px]",
      gambar: "/images/galeri-wajak.jpg",
    },
  ],
} as const;

export const SUARA_KOMUNITAS = [
  {
    kutipan:
      "“Begitu lihat kuota cabai Pujon padat, saya geser ke kubis dan langsung dapat mitra.”",
    nama: "Slamet Riyadi",
    peran: "Ketua Gapoktan Tani Maju, Pujon",
    aksen: "bg-surface",
  },
  {
    kutipan:
      "“Jadwal panen petani jelas. Kami tinggal pasang kebutuhan dan jemput tepat waktu.”",
    nama: "Kartini Wulandari",
    peran: "Mitra Serap CV Pangan Sejahtera, Gadang",
    aksen: "bg-aman-soft",
  },
  {
    kutipan:
      "“Kalau bingung warna zona atau ganti komoditas, tinggal tanya Jemi dan langsung jelas.”",
    nama: "Hendra Pratama",
    peran: "Petani Sayur Dataran Tinggi, Dau",
    aksen: "bg-waspada-soft",
  },
  {
    kutipan:
      "“Surplus dan defisit 33 kecamatan terpusat. Verifikasi lahan jadi jauh lebih cepat.”",
    nama: "Dewi Lestari",
    peran: "Petugas Pemantau Pangan, Poncokusumo",
    aksen: "bg-surface",
  },
] as const;

export const GLOSARIUM_SINGKAT = [
  {
    istilah: "Zona Hijau, Kuning, Merah",
    arti: "Status kapasitas luas tanam di tiap kecamatan.",
  },
  {
    istilah: "Kuota Aman",
    arti: "Batas luas tanam anjuran agar panen tidak berlebih.",
  },
  {
    istilah: "Neraca Pangan",
    arti: "Selisih produksi dan konsumsi untuk memetakan surplus atau defisit.",
  },
  {
    istilah: "Mitra Serap",
    arti: "Pembeli hasil panen seperti katering, pasar grosir, dan UMKM.",
  },
] as const;

export const FAQ_BERANDA = [
  {
    tanya: "Bagaimana cara menentukan peran setelah mendaftar?",
    jawab:
      "Daftar akun, lalu pilih peran Petani, Mitra Serap, atau Pemantau di halaman onboarding.",
  },
  {
    tanya: "Apakah Peta Pangan bisa dilihat tanpa masuk akun?",
    jawab:
      "Ya. Peta kuota dan neraca pangan 33 kecamatan bisa dibuka langsung tanpa masuk.",
  },
  {
    tanya: "Mengapa akses Pemantau memerlukan verifikasi khusus?",
    jawab:
      "Karena Pemantau mengatur kuota aman dan verifikasi lahan, aksesnya perlu kode instansi.",
  },
  {
    tanya: "Bagaimana cara membaca panduan di Pustaka Tani?",
    jawab:
      "Semua panduan budidaya, hama, dan pascapanen bisa dibaca langsung di web tanpa unduh berkas.",
  },
  {
    tanya: "Bagaimana cara menggunakan asisten Jemi?",
    jawab:
      "Jemi tersedia lewat chat teks di dasbor setelah masuk untuk cek kuota dan saran komoditas.",
  },
] as const;
