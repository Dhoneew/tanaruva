import { Suspense } from "react";
import type { Metadata } from "next";
import { PetaPanganInteractive } from "@/components/public/PetaPanganInteractive";
import { MapSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchKecamatanListLive } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Peta Zonasi Mitra Serap",
};

async function PetaMitraContent() {
  const [, kecamatanList] = await Promise.all([
    requireRole(["mitra_serap"]),
    fetchKecamatanListLive(),
  ]);
  return (
    <PetaPanganInteractive
      initialTab="zonasi"
      initialKecamatanId="poncokusumo"
      kecamatanList={kecamatanList}
    />
  );
}

export default function PetaMitraPage() {
  return (
    <Suspense fallback={<MapSkeleton />}>
      <PetaMitraContent />
    </Suspense>
  );
}
