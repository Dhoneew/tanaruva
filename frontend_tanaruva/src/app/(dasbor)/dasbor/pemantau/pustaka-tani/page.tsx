import { Suspense } from "react";
import type { Metadata } from "next";
import {
  KelolaPustakaClient,
  type PanduanRow,
} from "@/components/dasbor/pemantau/KelolaPustakaClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchPustakaListLive } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Kelola Pustaka Tani — Pemantau",
};

async function KelolaPustakaGuard() {
  const [, liveGuides] = await Promise.all([
    requireRole(["pemantau"]),
    fetchPustakaListLive(),
  ]);

  const rows: PanduanRow[] = liveGuides.map((g, idx) => ({
    id: `ps-${idx + 1}-${g.slug}`,
    slug: g.slug,
    judul: g.judul,
    kategori: g.kategori,
    komoditas: g.komoditas,
    ringkasan: g.ringkasan,
    status: "Terbit",
  }));

  return <KelolaPustakaClient initialRows={rows} />;
}

export default function KelolaPustakaPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KelolaPustakaGuard />
    </Suspense>
  );
}
