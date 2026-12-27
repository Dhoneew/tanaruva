import { Suspense } from "react";
import type { Metadata } from "next";
import { PetaPanganInteractive } from "@/components/public/PetaPanganInteractive";
import { MapSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchKecamatanListLive } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Peta Zonasi & Neraca Pemantau",
};

async function PetaPemantauContent() {
  const [, kecamatanList] = await Promise.all([
    requireRole(["pemantau"]),
    fetchKecamatanListLive(),
  ]);
  return (
    <PetaPanganInteractive
      initialTab="neraca"
      initialKecamatanId="kepanjen"
      kecamatanList={kecamatanList}
    />
  );
}

export default function PetaPemantauPage() {
  return (
    <Suspense fallback={<MapSkeleton />}>
      <PetaPemantauContent />
    </Suspense>
  );
}
