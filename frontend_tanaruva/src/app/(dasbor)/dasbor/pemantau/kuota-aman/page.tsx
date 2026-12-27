import { Suspense } from "react";
import type { Metadata } from "next";
import { KuotaAmanClient } from "@/components/dasbor/pemantau/KuotaAmanClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchKuotaAmanLive } from "@/lib/dasbor-api";

export const metadata: Metadata = {
  title: "Pengaturan Kuota Aman — Pemantau",
};

async function KuotaAmanGuard() {
  const session = await requireRole(["pemantau"]);
  const liveRows = await fetchKuotaAmanLive(session.accessToken);
  return <KuotaAmanClient initialRows={liveRows} />;
}

export default function KuotaAmanPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KuotaAmanGuard />
    </Suspense>
  );
}
