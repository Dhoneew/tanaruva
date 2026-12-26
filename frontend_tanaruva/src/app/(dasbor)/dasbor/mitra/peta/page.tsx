import { Suspense } from "react";
import type { Metadata } from "next";
import { PetaPanganInteractive } from "@/components/public/PetaPanganInteractive";
import { MapSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Peta Zonasi Mitra Serap",
};

async function PetaMitraContent() {
  await requireRole(["mitra_serap"]);
  return <PetaPanganInteractive initialTab="zonasi" initialKecamatanId="poncokusumo" />;
}

export default function PetaMitraPage() {
  return (
    <Suspense fallback={<MapSkeleton />}>
      <PetaMitraContent />
    </Suspense>
  );
}
