import { Suspense } from "react";
import type { Metadata } from "next";
import { PetaPanganInteractive } from "@/components/public/PetaPanganInteractive";
import { MapSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Peta Zonasi & Neraca Pemantau",
};

async function PetaPemantauContent() {
  await requireRole(["pemantau"]);
  return <PetaPanganInteractive initialTab="neraca" initialKecamatanId="kepanjen" />;
}

export default function PetaPemantauPage() {
  return (
    <Suspense fallback={<MapSkeleton />}>
      <PetaPemantauContent />
    </Suspense>
  );
}
