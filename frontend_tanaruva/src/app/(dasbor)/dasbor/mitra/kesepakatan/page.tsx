import { Suspense } from "react";
import type { Metadata } from "next";
import { KesepakatanMitraClient } from "@/components/dasbor/mitra/KesepakatanMitraClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Pelacakan Kesepakatan — Mitra Serap",
};

async function KesepakatanGuard() {
  await requireRole(["mitra_serap"]);
  return <KesepakatanMitraClient />;
}

export default function KesepakatanMitraPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KesepakatanGuard />
    </Suspense>
  );
}
