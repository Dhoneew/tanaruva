import "server-only";

import { cacheLife } from "next/cache";
import { backendFetch } from "@/lib/api";
import type { RingkasanPanganData } from "@/components/public/RingkasanPanganSplitScroll";
import {
  KECAMATAN_MALANG_33,
  PANDUAN_PUSTAKA_TANI,
  type KecamatanPanganData,
  type PanduanPustaka,
} from "@/lib/public-data";

interface BackendRingkasanPayload {
  totalKecamatan: number;
  totalKomoditas: number;
  totalLuasAktifHa: number;
  distribusiZona: {
    persenAman: number;
    persenWaspada: number;
    persenPenuh: number;
  };
  distribusiNeraca: {
    surplus: number;
    seimbang: number;
    defisit: number;
  };
}

interface BackendKecamatanItem {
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
  statusZona: KecamatanPanganData["statusZona"];
  produksiTon: number;
  kebutuhanTon: number;
  selisihNeracaTon: number;
  rasioNeracaPersen: number;
  statusNeraca: KecamatanPanganData["statusNeraca"];
  saranDistribusi: string;
  hasDataDasar: boolean;
  diperbarui: string;
}

interface BackendPustakaItem {
  slug: string;
  judul: string;
  ringkasan: string;
  kategori: PanduanPustaka["kategori"];
  komoditas: string;
  badgeLabel: string;
  waktuBaca: string;
  siklusPanen: string;
  ketinggian: string;
  kuotaReferensi: string;
  hargaAcuan: string;
  lokasiFoto: string;
  gambar: string;
  petaQuery: string;
  bagian: PanduanPustaka["bagian"];
  publishedAt?: string;
}

const FALLBACK_RINGKASAN: RingkasanPanganData = {
  totalLuasAktifHa: 4820,
  komoditasTerpantau: 14,
  wilayahSurplus: 19,
  wilayahDefisit: 4,
  statusNeraca: "Surplus Terjaga",
  distribusiZona: [
    {
      label: "Zona Hijau Aman",
      persen: 72,
      barColor: "bg-leaf",
      textColor: "text-forest",
    },
    {
      label: "Zona Kuning Waspada",
      persen: 18,
      barColor: "bg-waspada-accent",
      textColor: "text-waspada-text",
    },
    {
      label: "Zona Merah Penuh",
      persen: 10,
      barColor: "bg-danger",
      textColor: "text-penuh-text",
    },
  ],
};

function formatShortDateId(iso: string | undefined): string {
  if (!iso) return "15 Des 2026";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "15 Des 2026";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/**
 * Mengambil ringkasan pangan 33 kecamatan dari backend PostgreSQL
 * dengan Partial Prerendering ('use cache') + fallback aman saat build offline.
 */
export async function fetchRingkasanPanganLive(): Promise<RingkasanPanganData> {
  "use cache";
  cacheLife({ revalidate: 60 });

  const res = await backendFetch<BackendRingkasanPayload>(
    "/api/peta-pangan/ringkasan",
    { noStore: false, timeoutMs: 3000 }
  );

  if (!res.ok) {
    return FALLBACK_RINGKASAN;
  }

  const d = res.data;
  const statusNeraca =
    d.distribusiNeraca.surplus >= d.distribusiNeraca.defisit
      ? "Surplus Terjaga"
      : "Perlu Alokasi";

  return {
    totalLuasAktifHa: Math.round(d.totalLuasAktifHa),
    komoditasTerpantau: d.totalKomoditas,
    wilayahSurplus: d.distribusiNeraca.surplus,
    wilayahDefisit: d.distribusiNeraca.defisit,
    statusNeraca,
    distribusiZona: [
      {
        label: "Zona Hijau Aman",
        persen: d.distribusiZona.persenAman,
        barColor: "bg-leaf",
        textColor: "text-forest",
      },
      {
        label: "Zona Kuning Waspada",
        persen: d.distribusiZona.persenWaspada,
        barColor: "bg-waspada-accent",
        textColor: "text-waspada-text",
      },
      {
        label: "Zona Merah Penuh",
        persen: d.distribusiZona.persenPenuh,
        barColor: "bg-danger",
        textColor: "text-penuh-text",
      },
    ],
  };
}

/**
 * Mengambil daftar lengkap 33 kecamatan dari backend PostgreSQL.
 */
export async function fetchKecamatanListLive(): Promise<KecamatanPanganData[]> {
  "use cache";
  cacheLife({ revalidate: 30 });

  const res = await backendFetch<BackendKecamatanItem[]>(
    "/api/peta-pangan/kecamatan",
    { noStore: false, timeoutMs: 3000 }
  );

  if (!res.ok || !Array.isArray(res.data) || res.data.length === 0) {
    return KECAMATAN_MALANG_33;
  }

  const fallbackById = new Map<string, KecamatanPanganData>(
    KECAMATAN_MALANG_33.map((item) => [item.id, item])
  );

  return res.data.map((item) => {
    const fb = fallbackById.get(item.id);
    return {
      ...item,
      alternatifAman: fb?.alternatifAman ?? [
        {
          komoditas: item.komoditasUtama,
          detail: `Kuota aman ${item.rasioKuotaPersen}%, serapan lokal stabil`,
          skor: 88,
        },
      ],
    };
  });
}

function mapBackendPustaka(item: BackendPustakaItem): PanduanPustaka {
  return {
    slug: item.slug,
    judul: item.judul,
    ringkasan: item.ringkasan,
    kategori: item.kategori,
    komoditas: item.komoditas,
    badgeLabel: item.badgeLabel,
    waktuBaca: item.waktuBaca,
    diperbarui: formatShortDateId(item.publishedAt),
    siklusPanen: item.siklusPanen,
    ketinggian: item.ketinggian,
    kuotaReferensi: item.kuotaReferensi,
    hargaAcuan: item.hargaAcuan,
    lokasiFoto: item.lokasiFoto,
    gambar: item.gambar || "/images/komoditas-kubis-kentang.jpg",
    petaQuery: item.petaQuery,
    bagian: Array.isArray(item.bagian) ? item.bagian : [],
  };
}

/**
 * Mengambil katalog Pustaka Tani terbit dari backend PostgreSQL.
 */
export async function fetchPustakaListLive(): Promise<PanduanPustaka[]> {
  "use cache";
  cacheLife({ revalidate: 30 });

  const res = await backendFetch<BackendPustakaItem[]>("/api/pustaka-tani", {
    noStore: false,
    timeoutMs: 3000,
  });

  if (!res.ok || !Array.isArray(res.data) || res.data.length === 0) {
    return PANDUAN_PUSTAKA_TANI;
  }

  return res.data.map(mapBackendPustaka);
}

/**
 * Mengambil detail 1 panduan Pustaka Tani berdasarkan slug dari backend PostgreSQL.
 */
export async function fetchPustakaBySlugLive(
  slug: string
): Promise<PanduanPustaka | null> {
  "use cache";
  cacheLife({ revalidate: 30 });

  const res = await backendFetch<BackendPustakaItem>(
    `/api/pustaka-tani/${encodeURIComponent(slug)}`,
    { noStore: false, timeoutMs: 3000 }
  );

  if (res.ok && res.data) {
    return mapBackendPustaka(res.data);
  }

  // Fallback jika backend offline saat prerender build
  if (!res.ok && res.networkError) {
    return PANDUAN_PUSTAKA_TANI.find((g) => g.slug === slug) ?? null;
  }

  return null;
}
