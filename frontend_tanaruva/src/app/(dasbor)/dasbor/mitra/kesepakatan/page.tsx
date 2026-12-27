import { Suspense } from "react";
import type { Metadata } from "next";
import {
  KesepakatanMitraClient,
  type KesepakatanItem,
} from "@/components/dasbor/mitra/KesepakatanMitraClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchKesepakatanMitraLive } from "@/lib/dasbor-api";

export const metadata: Metadata = {
  title: "Pelacakan Kesepakatan — Mitra Serap",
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

function mapStatus(
  status: "menunggu" | "diterima" | "ditolak" | "selesai" | "dibatalkan"
): KesepakatanItem["status"] {
  if (status === "diterima") return "Diterima";
  if (status === "selesai") return "Selesai";
  if (status === "dibatalkan" || status === "ditolak") return "Dibatalkan";
  return "Menunggu Respon";
}

async function KesepakatanGuard() {
  const session = await requireRole(["mitra_serap"]);
  const liveDeals = await fetchKesepakatanMitraLive(session.accessToken);

  const mapped: KesepakatanItem[] = liveDeals.map((d) => ({
    id: d.id,
    komoditas: `${d.komoditas} Grade ${d.grade}`,
    petani: d.petaniNama,
    kecamatan: d.kecamatan,
    volumeTon: d.volumeTawaranTon,
    hargaPerKg: d.hargaTawaranPerKg,
    jadwalSerahTerima: formatDateId(d.tanggalPanen),
    status: mapStatus(d.status),
  }));

  return <KesepakatanMitraClient initialDeals={mapped} />;
}

export default function KesepakatanMitraPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KesepakatanGuard />
    </Suspense>
  );
}
