import { Suspense } from "react";
import type { Metadata } from "next";
import {
  KebutuhanPratanamClient,
  type KebutuhanItem,
} from "@/components/dasbor/mitra/KebutuhanPratanamClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchKebutuhanMitraLive } from "@/lib/dasbor-api";

export const metadata: Metadata = {
  title: "Kebutuhan Pembelian Pratanam — Mitra Serap",
};

async function KebutuhanGuard() {
  const session = await requireRole(["mitra_serap"]);
  const liveItems = await fetchKebutuhanMitraLive(session.accessToken);

  const mapped: KebutuhanItem[] = liveItems.map((item) => ({
    id: item.id,
    komoditas: item.komoditas,
    grade: item.grade,
    volumeTon: item.volumeTon,
    hargaTargetPerKg: item.hargaTargetPerKg,
    wilayahPrioritas: item.wilayahPrioritas,
    periodeKirim: item.periodeKirim,
    status: "Aktif",
  }));

  return (
    <KebutuhanPratanamClient
      initialKebutuhan={mapped}
      isVerified={session.profile.statusVerifikasi === "Terverifikasi"}
    />
  );
}

export default function KebutuhanMitraPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <KebutuhanGuard />
    </Suspense>
  );
}
