import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfilMitraClient } from "@/components/dasbor/mitra/ProfilMitraClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Profil Organisasi Mitra Serap",
};

async function ProfilMitraGuard() {
  const session = await requireRole(["mitra_serap"]);
  return <ProfilMitraClient profile={session.profile} />;
}

export default function ProfilMitraPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProfilMitraGuard />
    </Suspense>
  );
}
