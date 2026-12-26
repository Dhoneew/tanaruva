export type UserRole = "petani" | "mitra_serap" | "pemantau";

export type ZoneStatus = "aman" | "waspada" | "penuh" | "netral";
export type NeracaStatus = "surplus" | "seimbang" | "defisit" | "netral";

export interface DemoProfile {
  id: string;
  role: UserRole;
  nama: string;
  inisial: string;
  email: string;
  organisasi: string;
  wilayah: string;
  whatsapp: string;
  badgeVerifikasi: string;
  statusVerifikasi: "Terverifikasi" | "Menunggu Validasi";
  ringkasanMetrik: string;
  kodeInstansi?: string;
  kesepakatanAktifDiterima: number;
}

export interface KuotaKomoditas {
  id: string;
  kecamatan: string;
  kodePos: string;
  komoditas: string;
  luasAktifHa: number;
  batasAmanHa: number;
  luasTerverifikasiHa: number;
  luasMenungguVerifikasiHa: number;
  statusZona: ZoneStatus;
  statusNeraca: NeracaStatus;
  permintaanMitraTon: number;
}

export const DEMO_PROFILES: Record<UserRole, DemoProfile> = {
  petani: {
    id: "usr-petani-001",
    role: "petani",
    nama: "Pak Slamet Widodo",
    inisial: "PS",
    email: "pak.slamet@pujon.id",
    organisasi: "Gapoktan Tani Maju, Pujon",
    wilayah: "Kec. Pujon, Kab. Malang",
    whatsapp: "+62 813-3300-1122",
    badgeVerifikasi: "Petani Terverifikasi",
    statusVerifikasi: "Terverifikasi",
    ringkasanMetrik: "Tani Maju, 1,40 ha",
    kesepakatanAktifDiterima: 1,
  },
  mitra_serap: {
    id: "usr-mitra-001",
    role: "mitra_serap",
    nama: "CV Pangan Sejahtera",
    inisial: "CV",
    email: "pengadaan@pangansejahtera.id",
    organisasi: "Grosir & Pengolahan",
    wilayah: "4 Kecamatan Malang",
    whatsapp: "+62 811-2233-4455",
    badgeVerifikasi: "Mitra Serap Terverifikasi",
    statusVerifikasi: "Terverifikasi",
    ringkasanMetrik: "3 kebutuhan aktif · 12 kesepakatan",
    kesepakatanAktifDiterima: 1,
  },
  pemantau: {
    id: "usr-pemantau-001",
    role: "pemantau",
    nama: "Ir. Hendra Wijaya",
    inisial: "HW",
    email: "hendra@dtphp.malangkab.go.id",
    organisasi: "DTPHP Kab. Malang",
    wilayah: "33 Kecamatan Malang",
    whatsapp: "+62 812-3456-7890",
    badgeVerifikasi: "Pemantau DTPHP Terverifikasi",
    statusVerifikasi: "Terverifikasi",
    ringkasanMetrik: "14 laporan menunggu verifikasi PPL",
    kodeInstansi: "MLG-DTPHP-2026-8841",
    kesepakatanAktifDiterima: 0,
  },
};

/**
 * Data kuota terkalibrasi 100% sesuai desain FigCraft Tanaruva_UI:
 * - Cabai Rawit Pujon: 142,35 / 150 ha (94,9% Waspada) + 0,35 ha -> 142,70 / 150 ha (95,1% Zona Merah Penuh)
 * - Kubis Dataran Tinggi Pujon: 84,00 / 200 ha (42,0% Aman) + 0,35 ha -> 84,35 / 200 ha (42,2% Aman)
 * - Bawang Merah Pujon: 252,00 / 300 ha (84,0% Waspada) + 0,35 ha -> 252,35 / 300 ha (84,1% Waspada)
 * - Cabai Rawit Poncokusumo: 364,00 / 350 ha (104,0% Zona Merah Penuh)
 */
export const KUOTA_TERKALIBRASI_MALANG: KuotaKomoditas[] = [
  {
    id: "pujon-cabai-rawit",
    kecamatan: "Pujon",
    kodePos: "65391",
    komoditas: "Cabai Rawit",
    luasAktifHa: 142.35,
    batasAmanHa: 150,
    luasTerverifikasiHa: 128.1,
    luasMenungguVerifikasiHa: 14.25,
    statusZona: "waspada",
    statusNeraca: "seimbang",
    permintaanMitraTon: 18,
  },
  {
    id: "pujon-kubis",
    kecamatan: "Pujon",
    kodePos: "65391",
    komoditas: "Kubis Dataran Tinggi",
    luasAktifHa: 84.0,
    batasAmanHa: 200,
    luasTerverifikasiHa: 76.0,
    luasMenungguVerifikasiHa: 8.0,
    statusZona: "aman",
    statusNeraca: "surplus",
    permintaanMitraTon: 42,
  },
  {
    id: "pujon-bawang-merah",
    kecamatan: "Pujon",
    kodePos: "65391",
    komoditas: "Bawang Merah",
    luasAktifHa: 252.0,
    batasAmanHa: 300,
    luasTerverifikasiHa: 210.0,
    luasMenungguVerifikasiHa: 42.0,
    statusZona: "waspada",
    statusNeraca: "surplus",
    permintaanMitraTon: 28,
  },
  {
    id: "poncokusumo-cabai-rawit",
    kecamatan: "Poncokusumo",
    kodePos: "65157",
    komoditas: "Cabai Rawit",
    luasAktifHa: 364.0,
    batasAmanHa: 350,
    luasTerverifikasiHa: 312.0,
    luasMenungguVerifikasiHa: 52.0,
    statusZona: "penuh",
    statusNeraca: "surplus",
    permintaanMitraTon: 12,
  },
  {
    id: "dau-tomat",
    kecamatan: "Dau",
    kodePos: "65151",
    komoditas: "Tomat Rotasi",
    luasAktifHa: 120.0,
    batasAmanHa: 250,
    luasTerverifikasiHa: 108.0,
    luasMenungguVerifikasiHa: 12.0,
    statusZona: "aman",
    statusNeraca: "seimbang",
    permintaanMitraTon: 35,
  },
  {
    id: "gondanglegi-jagung",
    kecamatan: "Gondanglegi",
    kodePos: "65174",
    komoditas: "Jagung Pipilan",
    luasAktifHa: 930.0,
    batasAmanHa: 1500,
    luasTerverifikasiHa: 840.0,
    luasMenungguVerifikasiHa: 90.0,
    statusZona: "aman",
    statusNeraca: "surplus",
    permintaanMitraTon: 140,
  },
  {
    id: "kepanjen-bawang-merah",
    kecamatan: "Kepanjen",
    kodePos: "65163",
    komoditas: "Bawang Merah",
    luasAktifHa: 108.0,
    batasAmanHa: 200,
    luasTerverifikasiHa: 96.0,
    luasMenungguVerifikasiHa: 12.0,
    statusZona: "aman",
    statusNeraca: "defisit",
    permintaanMitraTon: 95,
  },
  {
    id: "tirtoyudo-kentang",
    kecamatan: "Tirtoyudo",
    kodePos: "65182",
    komoditas: "Kentang Dataran Tinggi",
    luasAktifHa: 0,
    batasAmanHa: 0,
    luasTerverifikasiHa: 0,
    luasMenungguVerifikasiHa: 0,
    statusZona: "netral",
    statusNeraca: "netral",
    permintaanMitraTon: 0,
  },
];

export interface SimulasiKuotaResult {
  luasSebelumHa: number;
  luasSesudahHa: number;
  batasAmanHa: number;
  rasioSebelumPersen: number;
  rasioSesudahPersen: number;
  statusSebelum: ZoneStatus;
  statusSesudah: ZoneStatus;
}

/**
 * Menghitung rasio & status zona kuota tanam berdasarkan ambang resmi Tanaruva:
 * - < 75%   : Zona Hijau (Aman)
 * - 75%–95% : Zona Kuning (Waspada)
 * - >= 95%  : Zona Merah (Kuota Penuh)
 */
export function tentukanStatusZona(rasioPersen: number, batasAmanHa: number): ZoneStatus {
  if (batasAmanHa <= 0) return "netral";
  if (rasioPersen >= 95) return "penuh";
  if (rasioPersen >= 75) return "waspada";
  return "aman";
}

export function hitungSimulasiKuota(
  luasAktifHa: number,
  batasAmanHa: number,
  tambahanHa: number
): SimulasiKuotaResult {
  const luasSesudahHa = Number((luasAktifHa + tambahanHa).toFixed(2));
  const rasioSebelumPersen =
    batasAmanHa > 0 ? Number(((luasAktifHa / batasAmanHa) * 100).toFixed(1)) : 0;
  const rasioSesudahPersen =
    batasAmanHa > 0 ? Number(((luasSesudahHa / batasAmanHa) * 100).toFixed(1)) : 0;

  return {
    luasSebelumHa: luasAktifHa,
    luasSesudahHa,
    batasAmanHa,
    rasioSebelumPersen,
    rasioSesudahPersen,
    statusSebelum: tentukanStatusZona(rasioSebelumPersen, batasAmanHa),
    statusSesudah: tentukanStatusZona(rasioSesudahPersen, batasAmanHa),
  };
}

export function formatAngkaId(nilai: number, desimal = 2): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal,
  }).format(nilai);
}

export function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}
