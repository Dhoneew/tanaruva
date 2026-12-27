import { Suspense } from "react";
import type { Metadata } from "next";
import { PetaPanganInteractive } from "@/components/public/PetaPanganInteractive";
import { MapSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchKecamatanListLive } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Peta Zonasi Petani",
};

async function PetaPetaniContent() {
  const [, kecamatanList] = await Promise.all([
    requireRole(["petani"]),
    fetchKecamatanListLive(),
  ]);
  return (
    <PetaPanganInteractive
      initialTab="zonasi"
      initialKecamatanId="pujon"
      kecamatanList={kecamatanList}
    />
  );
}

export default function PetaPetaniPage() {
  return (
    <Suspense fallback={<MapSkeleton />}>
      <PetaPetaniContent />
    </Suspense>
  );
}
