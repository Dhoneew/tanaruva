import { Suspense } from "react";
import type { Metadata } from "next";
import { VerifikasiLapanganClient } from "@/components/dasbor/pemantau/VerifikasiLapanganClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Verifikasi Lapangan — Pemantau",
};

async function VerifikasiGuard() {
  await requireRole(["pemantau"]);
  return <VerifikasiLapanganClient />;
}

export default function VerifikasiLapanganPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <VerifikasiGuard />
    </Suspense>
  );
}
