import { Suspense } from "react";
import type { Metadata } from "next";
import { TabelWilayahMalang } from "@/components/public/TabelWilayahMalang";
import { MapSkeleton } from "@/components/ui";
import { fetchKecamatanListLive } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Mode Tabel Wilayah — Daftar Kuota 33 Kecamatan",
  description:
    "Mode tabel hemat kuota untuk melihat status zona, verifikasi lahan, dan kapasitas kuota aman di seluruh 33 kecamatan Kabupaten Malang.",
  alternates: {
    canonical: "/peta-pangan/tabel",
  },
};

async function TabelWilayahContent() {
  const kecamatanList = await fetchKecamatanListLive();
  return <TabelWilayahMalang kecamatanList={kecamatanList} />;
}

export default function PetaPanganTabelPage() {
  return (
    <main className="flex flex-1 flex-col bg-canvas">
      <Suspense fallback={<MapSkeleton />}>
        <TabelWilayahContent />
      </Suspense>
    </main>
  );
}
