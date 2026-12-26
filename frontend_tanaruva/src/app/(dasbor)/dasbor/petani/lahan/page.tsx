import { Suspense } from "react";
import type { Metadata } from "next";
import { ManajemenLahanClient } from "@/components/dasbor/petani/ManajemenLahanClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Manajemen Lahan & Kelompok Tani",
};

async function ManajemenLahanGuard() {
  await requireRole(["petani"]);
  return <ManajemenLahanClient />;
}

export default function ManajemenLahanPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ManajemenLahanGuard />
    </Suspense>
  );
}
