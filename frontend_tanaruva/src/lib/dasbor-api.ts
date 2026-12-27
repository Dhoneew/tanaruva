import "server-only";

import type { NotificationItem } from "@/components/dasbor/nav-config";
import { backendFetch } from "@/lib/api";
import type { KuotaKomoditas } from "@/lib/domain";

export interface LiveLahanItem {
  id: string;
  userId: string;
  kecamatanId: string;
  kecamatan: string;
  namaPetak: string;
  desaBlok: string;
  luasHa: number;
  luasTerpakaiHa: number;
  sisaLuasHa: number;
  komoditasAktif: string;
  statusVerifikasi: "menunggu" | "terverifikasi" | "revisi" | "ditolak";
  catatanPpl: string | null;
}

export interface LiveRencanaTanamItem {
  id: string;
  lahanId: string;
  namaPetak: string;
  kecamatanId: string;
  kecamatan: string;
  komoditasId: string;
  komoditas: string;
  luasTanamHa: number;
  tanggalTanam: string;
  estimasiPanenTanggal: string;
  estimasiHasilTon: number;
  status: string;
  statusVerifikasi: string;
}

export interface LivePanenItem {
  id: string;
  userId: string;
  petaniNama: string;
  petaniOrganisasi: string;
  kecamatanId: string;
  kecamatan: string;
  komoditasId: string;
  komoditas: string;
  grade: "A" | "B" | "C";
  estimasiStokTon: number;
  volumeTon: number;
  volumeTerserapTon: number;
  sisaStokTon: number;
  hargaPerKg: number;
  tanggalPanen: string;
  status: "draft" | "tersedia" | "sebagian_terserap" | "habis" | "dibatalkan";
  catatan: string;
}

export interface LiveTawaranMasukItem {
  id: string;
  panenId: string;
  mitraId: string;
  mitraNama: string;
  mitraOrganisasi: string;
  mitraWhatsapp: string;
  komoditas: string;
  kecamatan: string;
  grade: "A" | "B" | "C";
  tanggalPanen: string;
  volumeTawaranTon: number;
  hargaTawaranPerKg: number;
  catatanPengiriman: string;
  status: "menunggu" | "diterima" | "ditolak" | "selesai" | "dibatalkan";
  createdAt: string;
}

export interface LiveWeatherSnapshot {
  kecamatanId: string;
  kecamatanNama: string;
  suhuC: number;
  kelembapanRh: number;
  kondisi: string;
  sumber: "open-meteo" | "estimasi-wilayah";
  diperbaruiIso: string;
}

export interface LivePetaniRingkasan {
  totalLuasHa: number;
  jumlahPetak: number;
  kecamatanUtamaId: string;
  kecamatanUtamaNama: string;
  estimasiPanenMusimIniTon: number;
  skorKesiapan: number;
  kuotaSorotan: {
    id: string;
    komoditasId: string;
    komoditas: string;
    luasAktifHa: number;
    batasAmanHa: number;
    rasioPersen: number;
    statusZona: "aman" | "waspada" | "penuh" | "netral";
    permintaanMitraTon: number;
  } | null;
  komoditasAman: {
    id: string;
    komoditasId: string;
    komoditas: string;
    luasAktifHa: number;
    batasAmanHa: number;
    rasioPersen: number;
    statusZona: "aman" | "waspada" | "penuh" | "netral";
    permintaanMitraTon: number;
  }[];
  totalPermintaanAmanTon: number;
  komposisiKomoditas: {
    label: string;
    luasHa: number;
    pct: number;
    color: string;
  }[];
  cuaca: LiveWeatherSnapshot;
  tawaranMasukMenunggu: number;
  tawaranMasukTerbaru: LiveTawaranMasukItem[];
}

export interface LiveProyeksiBulanan {
  tahun: number;
  totalTahunanTon: number;
  rataRataBulananTon: number;
  highlight: {
    bulan: string;
    proyeksiTon: number;
    deltaYoyPersen: number;
  };
  bars: {
    bulanIndex: number;
    month: string;
    proyeksiTon: number;
    realisasiTon: number | null;
    deltaYoyPersen: number;
    isForecast: boolean;
    pct: number;
    isHighlight: boolean;
  }[];
}

export interface LiveMitraRingkasan {
  kebutuhanPratanamAktifTon: number;
  jumlahKebutuhanAktif: number;
  penawaranSiapSerapLot: number;
  kesepakatanDiterimaAktif: number;
  tawaranMenungguRespon: number;
  totalVolumeKesepakatanTon: number;
  indeksPemenuhan: number;
  komposisiKebutuhan: {
    label: string;
    ton: number;
    pct: number;
    color: string;
  }[];
  serapanBulanan: {
    totalTon: number;
    rataBulananTon: number;
    highlightMonth: string;
    highlightTon: number;
    bars: {
      month: string;
      pct: number;
      isHighlight: boolean;
      isForecast: boolean;
    }[];
  };
}

export interface LiveKebutuhanSerapItem {
  id: string;
  komoditasId: string;
  komoditas: string;
  wilayahPrioritas: string;
  grade: "A" | "B" | "Campur";
  volumeTon: number;
  hargaTargetPerKg: number;
  periodeKirim: string;
  status: "aktif" | "terpenuhi" | "ditutup";
  catatan: string;
}

export interface LiveKesepakatanItem {
  id: string;
  panenId: string;
  mitraId: string;
  mitraNama: string;
  petaniId: string;
  petaniNama: string;
  kecamatan: string;
  komoditas: string;
  grade: string;
  tanggalPanen: string;
  volumeTawaranTon: number;
  hargaTawaranPerKg: number;
  catatanPengiriman: string;
  status: "menunggu" | "diterima" | "ditolak" | "selesai" | "dibatalkan";
}

export interface LivePemantauRingkasan {
  totalKecamatan: number;
  totalLuasAktifHa: number;
  rasioLaporanTerverifikasiPersen: number;
  antreanVerifikasiTotal: number;
  antreanLahan: number;
  antreanRencanaTanam: number;
  antreanLaporanHama: number;
  antreanMitra: number;
  kecamatanSurplus: number;
  kecamatanSeimbang: number;
  kecamatanDefisit: number;
  indeksKetahanan: number;
  saranPenyaluran: {
    id: string;
    komoditas: string;
    kecamatanAsal: string;
    kecamatanTujuan: string;
    surplusAsalTon: number;
    defisitTujuanTon: number;
    saranAlokasiTon: number;
    jarakKm: number;
    prioritas: string;
    status: string;
    catatanArahan: string;
  }[];
}

export interface LiveVerifikasiAntrean {
  lahan: {
    id: string;
    tipe: "lahan";
    namaPetak: string;
    desaBlok: string;
    luasHa: number;
    komoditasAktif: string;
    petaniNama: string;
    kecamatan: string;
    statusVerifikasi: string;
    catatanPpl: string | null;
    createdAt: string;
  }[];
  rencanaTanam: {
    id: string;
    tipe: "rencana-tanam";
    namaPetak: string;
    petaniNama: string;
    kecamatan: string;
    komoditas: string;
    luasTanamHa: number;
    tanggalTanam: string;
    estimasiPanenTanggal: string;
    statusVerifikasi: string;
    catatanPpl: string | null;
    createdAt: string;
  }[];
  laporanHama: {
    id: string;
    tipe: "laporan-hama";
    komoditas: string;
    diagnosis: string;
    tingkatKeyakinan: string;
    fotoUrl: string;
    catatanPetani: string;
    petaniNama: string;
    kecamatan: string;
    statusVerifikasi: string;
    catatanPpl: string | null;
    createdAt: string;
  }[];
  mitra: {
    id: string;
    tipe: "mitra";
    namaLengkap: string;
    organisasi: string;
    wilayah: string;
    whatsapp: string;
    email: string;
    statusVerifikasi: string;
    createdAt: string;
  }[];
}

export interface LiveJemiChatMessage {
  id: string;
  sender: "user" | "jemi";
  text: string;
  steps?: string[];
  kategori?: string;
  createdAt?: string;
}

interface BackendKuotaItem {
  id: string;
  kecamatanId?: string;
  kecamatan: string;
  kodePos?: string;
  komoditasId?: string;
  komoditas: string;
  luasAktifHa: number;
  batasAmanHa: number;
  luasTerverifikasiHa: number;
  luasMenungguVerifikasiHa: number;
  statusZona: KuotaKomoditas["statusZona"];
  statusNeraca?: KuotaKomoditas["statusNeraca"];
  permintaanMitraTon?: number;
}

export async function fetchNotificationsLive(
  token: string
): Promise<NotificationItem[]> {
  const res = await backendFetch<{
    items: NotificationItem[];
    unreadCount: number;
  }>("/api/notifications", { token });
  return res.ok && Array.isArray(res.data?.items) ? res.data.items : [];
}

export async function fetchRingkasanPetaniLive(
  token: string
): Promise<LivePetaniRingkasan | null> {
  const res = await backendFetch<LivePetaniRingkasan>("/api/lahan/ringkasan", {
    token,
    timeoutMs: 6000,
  });
  return res.ok ? res.data : null;
}

export async function fetchLahanPetaniLive(
  token: string
): Promise<LiveLahanItem[]> {
  const res = await backendFetch<LiveLahanItem[]>("/api/lahan", { token });
  return res.ok && Array.isArray(res.data) ? res.data : [];
}

export async function fetchRencanaTanamPetaniLive(
  token: string
): Promise<LiveRencanaTanamItem[]> {
  const res = await backendFetch<LiveRencanaTanamItem[]>("/api/rencana-tanam", {
    token,
  });
  return res.ok && Array.isArray(res.data) ? res.data : [];
}

export async function fetchPanenLive(token: string): Promise<LivePanenItem[]> {
  const res = await backendFetch<LivePanenItem[]>("/api/panen", { token });
  return res.ok && Array.isArray(res.data) ? res.data : [];
}

export async function fetchTawaranMasukPetaniLive(
  token: string
): Promise<LiveTawaranMasukItem[]> {
  const res = await backendFetch<LiveTawaranMasukItem[]>(
    "/api/panen/tawaran-masuk",
    { token }
  );
  return res.ok && Array.isArray(res.data) ? res.data : [];
}

export async function fetchProyeksiBulananLive(
  token: string,
  tahun = 2026
): Promise<LiveProyeksiBulanan | null> {
  const res = await backendFetch<LiveProyeksiBulanan>(
    `/api/panen/proyeksi-bulanan?tahun=${tahun}`,
    { token }
  );
  return res.ok ? res.data : null;
}

export async function fetchJemiRiwayatLive(
  token: string
): Promise<LiveJemiChatMessage[]> {
  const res = await backendFetch<LiveJemiChatMessage[]>("/api/jemi/riwayat", {
    token,
  });
  return res.ok && Array.isArray(res.data) ? res.data : [];
}

export async function fetchKuotaByKecamatanLive(
  kecamatanId?: string
): Promise<KuotaKomoditas[]> {
  const qs = kecamatanId
    ? `?kecamatanId=${encodeURIComponent(kecamatanId)}`
    : "";
  const res = await backendFetch<{
    kuotaSebaran: BackendKuotaItem[];
  }>(`/api/peta-pangan/komoditas${qs}`);

  if (!res.ok || !Array.isArray(res.data?.kuotaSebaran)) {
    return [];
  }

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
    statusNeraca: k.statusNeraca ?? "seimbang",
    permintaanMitraTon: k.permintaanMitraTon ?? 0,
  }));
}

export async function fetchKuotaPujonLive(): Promise<KuotaKomoditas[]> {
  return fetchKuotaByKecamatanLive("pujon");
}

export async function fetchRingkasanMitraLive(
  token: string
): Promise<LiveMitraRingkasan | null> {
  const res = await backendFetch<LiveMitraRingkasan>(
    "/api/mitra-serap/ringkasan",
    { token }
  );
  return res.ok ? res.data : null;
}

export async function fetchKebutuhanMitraLive(
  token: string
): Promise<LiveKebutuhanSerapItem[]> {
  const res = await backendFetch<LiveKebutuhanSerapItem[]>(
    "/api/mitra-serap/kebutuhan",
    { token }
  );
  return res.ok && Array.isArray(res.data) ? res.data : [];
}

export async function fetchPenawaranSiapSerapLive(
  token: string
): Promise<LivePanenItem[]> {
  const res = await backendFetch<LivePanenItem[]>(
    "/api/mitra-serap/penawaran",
    { token }
  );
  return res.ok && Array.isArray(res.data) ? res.data : [];
}

export async function fetchKesepakatanMitraLive(
  token: string
): Promise<LiveKesepakatanItem[]> {
  const res = await backendFetch<LiveKesepakatanItem[]>(
    "/api/mitra-serap/kesepakatan",
    { token }
  );
  return res.ok && Array.isArray(res.data) ? res.data : [];
}

export async function fetchRingkasanPemantauLive(
  token: string
): Promise<LivePemantauRingkasan | null> {
  const res = await backendFetch<LivePemantauRingkasan>(
    "/api/pemantau/ringkasan",
    { token }
  );
  return res.ok ? res.data : null;
}

export async function fetchAntreanVerifikasiLive(
  token: string
): Promise<LiveVerifikasiAntrean | null> {
  const res = await backendFetch<LiveVerifikasiAntrean>(
    "/api/pemantau/verifikasi",
    { token }
  );
  return res.ok ? res.data : null;
}

export async function fetchKuotaAmanLive(
  token: string
): Promise<KuotaKomoditas[]> {
  const res = await backendFetch<BackendKuotaItem[]>(
    "/api/pemantau/kuota-aman",
    { token }
  );

  if (!res.ok || !Array.isArray(res.data)) {
    return [];
  }

  return res.data
    .filter((k) => k.batasAmanHa > 0)
    .map((k) => ({
      id: k.id,
      kecamatan: k.kecamatan,
      kodePos: k.kodePos ?? "",
      komoditas: k.komoditas,
      luasAktifHa: k.luasAktifHa,
      batasAmanHa: k.batasAmanHa,
      luasTerverifikasiHa: k.luasTerverifikasiHa,
      luasMenungguVerifikasiHa: k.luasMenungguVerifikasiHa,
      statusZona: k.statusZona,
      statusNeraca: k.statusNeraca ?? "seimbang",
      permintaanMitraTon: k.permintaanMitraTon ?? 0,
    }));
}

export interface LiveKodeInstansiItem {
  kode: string;
  instansi: string;
  kuotaMaks: number;
  terpakai: number;
  sisaKuota: number;
  isActive: boolean;
  createdAt: string;
}

export async function fetchKodeInstansiLive(
  token: string
): Promise<LiveKodeInstansiItem[]> {
  const res = await backendFetch<LiveKodeInstansiItem[]>(
    "/api/pemantau/kode-instansi",
    { token, noStore: true }
  );
  return res.ok && Array.isArray(res.data) ? res.data : [];
}
