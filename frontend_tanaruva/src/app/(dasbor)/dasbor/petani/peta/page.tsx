import { Suspense } from "react";
import type { Metadata } from "next";
import { PetaPanganInteractive } from "@/components/public/PetaPanganInteractive";
import { MapSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Peta Zonasi Petani",
};

async function PetaPetaniContent() {
  await requireRole(["petani"]);
  return <PetaPanganInteractive initialTab="zonasi" initialKecamatanId="pujon" />;
}

export default function PetaPetaniPage() {
  return (
    <Suspense fallback={<MapSkeleton />}>
      <PetaPetaniContent />
    </Suspense>
  );
}
