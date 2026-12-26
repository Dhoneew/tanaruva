import { Suspense } from "react";
import type { Metadata } from "next";
import { KebutuhanPratanamClient } from "@/components/dasbor/mitra/KebutuhanPratanamClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Kebutuhan Pembelian Pratanam — Mitra Serap",
};

async function KebutuhanGuard() {
  await requireRole(["mitra_serap"]);
  return <KebutuhanPratanamClient />;
}

export default function KebutuhanMitraPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KebutuhanGuard />
    </Suspense>
  );
}
