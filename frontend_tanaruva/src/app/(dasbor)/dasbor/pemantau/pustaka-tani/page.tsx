import { Suspense } from "react";
import type { Metadata } from "next";
import { KelolaPustakaClient } from "@/components/dasbor/pemantau/KelolaPustakaClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Kelola Pustaka Tani — Pemantau",
};

async function KelolaPustakaGuard() {
  await requireRole(["pemantau"]);
  return <KelolaPustakaClient />;
}

export default function KelolaPustakaPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KelolaPustakaGuard />
    </Suspense>
  );
}
