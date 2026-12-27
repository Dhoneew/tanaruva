import { Suspense } from "react";
import type { Metadata } from "next";
import {
  KelolaPanenClient,
  type PenawaranItem,
  type TawaranMitraMasuk,
} from "@/components/dasbor/petani/KelolaPanenClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import {
  fetchPanenLive,
  fetchTawaranMasukPetaniLive,
} from "@/lib/dasbor-api";

export const metadata: Metadata = {
  title: "Kelola Panen & Penawaran",
  description:
    "Catat estimasi hasil panen, publikasikan stok Grade A/B, dan kelola tawaran pembelian dari Mitra Serap.",
};

function formatDateId(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

async function KelolaPanenGuard() {
  const session = await requireRole(["petani"]);
  const [livePanen, liveTawaran] = await Promise.all([
    fetchPanenLive(session.accessToken),
    fetchTawaranMasukPetaniLive(session.accessToken),
  ]);

  const tawaranCountByPanen = new Map<string, number>();
  for (const t of liveTawaran) {
    tawaranCountByPanen.set(
      t.panenId,
      (tawaranCountByPanen.get(t.panenId) ?? 0) + 1
    );
  }

  const mappedPenawaran: PenawaranItem[] = livePanen.map((item) => ({
    id: item.id,
    komoditas: item.komoditas,
    grade: item.grade,
    volumeTon: item.volumeTon,
    hargaPerKg: item.hargaPerKg,
    tanggalPanen: formatDateId(item.tanggalPanen),
    jumlahTawaranMitra: tawaranCountByPanen.get(item.id) ?? 0,
    status: item.status === "dibatalkan" ? "Dibatalkan" : "Aktif",
  }));

  const mappedTawaran: TawaranMitraMasuk[] = liveTawaran.map((t) => ({
    id: t.id,
    mitra: t.mitraNama,
    mitraWhatsapp: t.mitraWhatsapp,
    komoditas: t.komoditas,
    grade: t.grade === "B" ? "B" : "A",
    volumeTon: t.volumeTawaranTon,
    hargaPerKg: t.hargaTawaranPerKg,
    jadwalJemput:
      t.catatanPengiriman ||
      `${formatDateId(t.tanggalPanen)}, Kec. ${t.kecamatan}`,
    status:
      t.status === "diterima" || t.status === "selesai"
        ? "Diterima"
        : t.status === "ditolak" || t.status === "dibatalkan"
        ? "Ditolak"
        : "Menunggu Respon",
  }));

  return (
    <KelolaPanenClient
      initialPenawaran={mappedPenawaran}
      initialTawaranMasuk={mappedTawaran}
    />
  );
}

export default function KelolaPanenPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KelolaPanenGuard />
    </Suspense>
  );
}
