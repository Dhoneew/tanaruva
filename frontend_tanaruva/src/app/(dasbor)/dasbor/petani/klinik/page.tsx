import { Suspense } from "react";
import type { Metadata } from "next";
import { KlinikJemiClient } from "@/components/dasbor/petani/KlinikJemiClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Klinik Tanaman & Chat Jemi",
  description:
    "Periksa gejala foto daun tanaman, lihat langkah pengendalian hama, dan konsultasi lewat obrolan teks Jemi.",
};

interface KlinikPageProps {
  searchParams: Promise<{ tab?: string }>;
}

async function KlinikGuard({
  searchParams,
}: {
  searchParams: KlinikPageProps["searchParams"];
}) {
  await requireRole(["petani"]);
  const params = await searchParams;
  const initialTab = params.tab === "jemi" ? "jemi" : "klinik";
  return <KlinikJemiClient initialTab={initialTab} />;
}

export default function KlinikPetaniPage({ searchParams }: KlinikPageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KlinikGuard searchParams={searchParams} />
    </Suspense>
  );
}
