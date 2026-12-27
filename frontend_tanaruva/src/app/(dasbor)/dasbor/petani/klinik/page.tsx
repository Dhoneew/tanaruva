import { Suspense } from "react";
import type { Metadata } from "next";
import { KlinikJemiClient } from "@/components/dasbor/petani/KlinikJemiClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchJemiRiwayatLive } from "@/lib/dasbor-api";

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
  const session = await requireRole(["petani"]);
  const [params, history] = await Promise.all([
    searchParams,
    fetchJemiRiwayatLive(session.accessToken),
  ]);
  const initialTab = params.tab === "jemi" ? "jemi" : "klinik";

  return (
    <KlinikJemiClient
      initialTab={initialTab}
      initialMessages={history}
      wilayahLabel={session.profile.wilayah}
    />
  );
}

export default function KlinikPetaniPage({ searchParams }: KlinikPageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KlinikGuard searchParams={searchParams} />
    </Suspense>
  );
}
