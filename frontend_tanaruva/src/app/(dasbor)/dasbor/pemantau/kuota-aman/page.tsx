import { Suspense } from "react";
import type { Metadata } from "next";
import { KuotaAmanClient } from "@/components/dasbor/pemantau/KuotaAmanClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Pengaturan Kuota Aman — Pemantau",
};

async function KuotaAmanGuard() {
  await requireRole(["pemantau"]);
  return <KuotaAmanClient />;
}

export default function KuotaAmanPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KuotaAmanGuard />
    </Suspense>
  );
}
