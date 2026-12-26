import { Suspense } from "react";
import type { Metadata } from "next";
import { KelolaPanenClient } from "@/components/dasbor/petani/KelolaPanenClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Kelola Panen & Penawaran",
  description:
    "Catat estimasi hasil panen, publikasikan stok Grade A/B, dan kelola tawaran pembelian dari Mitra Serap.",
};

async function KelolaPanenGuard() {
  await requireRole(["petani"]);
  return <KelolaPanenClient />;
}

export default function KelolaPanenPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KelolaPanenGuard />
    </Suspense>
  );
}
