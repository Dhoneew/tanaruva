import { Suspense } from "react";
import type { Metadata } from "next";
import {
  PetaPanganInteractive,
  type PetaTab,
} from "@/components/public/PetaPanganInteractive";
import { MapSkeleton } from "@/components/ui";
import { fetchKecamatanListLive } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Peta Pangan Publik 33 Kecamatan Kabupaten Malang",
  description:
    "Pantau kapasitas kuota tanam (Zona Hijau, Kuning, Merah) dan neraca pangan (Surplus, Seimbang, Defisit) di 33 kecamatan Kabupaten Malang.",
  alternates: {
    canonical: "/peta-pangan",
  },
};

interface PetaPanganPageProps {
  searchParams: Promise<{
    tab?: string;
    view?: string;
    kecamatan?: string;
    komoditas?: string;
  }>;
}

async function PetaPanganContent({
  searchParams,
}: {
  searchParams: PetaPanganPageProps["searchParams"];
}) {
  const [params, kecamatanList] = await Promise.all([
    searchParams,
    fetchKecamatanListLive(),
  ]);
  const initialTab: PetaTab = params.tab === "neraca" ? "neraca" : "zonasi";
  const initialView = params.view === "tabel" ? "tabel" : "peta";

  return (
    <PetaPanganInteractive
      initialTab={initialTab}
      initialView={initialView}
      initialKecamatanId={params.kecamatan}
      initialKomoditas={params.komoditas}
      kecamatanList={kecamatanList}
    />
  );
}

export default function PetaPanganPage({ searchParams }: PetaPanganPageProps) {
  return (
    <main className="flex flex-1 flex-col bg-canvas">
      <Suspense fallback={<MapSkeleton />}>
        <PetaPanganContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
