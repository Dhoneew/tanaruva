import { Suspense } from "react";
import type { Metadata } from "next";
import { PerencanaTanamClient } from "@/components/dasbor/petani/PerencanaTanamClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Perencana Tanam Petani",
  description:
    "Simulasikan luas tanam dan cek batas kuota aman kecamatan sebelum menentukan komoditas.",
};

async function PerencanaTanamGuard() {
  await requireRole(["petani"]);
  return <PerencanaTanamClient />;
}

export default function PerencanaTanamPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <PerencanaTanamGuard />
    </Suspense>
  );
}
