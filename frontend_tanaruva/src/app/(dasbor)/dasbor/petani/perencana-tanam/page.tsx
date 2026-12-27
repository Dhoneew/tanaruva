import { Suspense } from "react";
import type { Metadata } from "next";
import { PerencanaTanamClient } from "@/components/dasbor/petani/PerencanaTanamClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import {
  fetchKuotaByKecamatanLive,
  fetchLahanPetaniLive,
} from "@/lib/dasbor-api";

export const metadata: Metadata = {
  title: "Perencana Tanam Petani",
  description:
    "Simulasikan luas tanam dan cek batas kuota aman kecamatan sebelum menentukan komoditas.",
};

async function PerencanaTanamGuard() {
  const session = await requireRole(["petani"]);
  const liveLahan = await fetchLahanPetaniLive(session.accessToken);
  const primaryKecamatanId =
    liveLahan[0]?.kecamatanId ?? session.profile.kecamatanId ?? "pujon";

  const [kecamatanKuota, allKuota] = await Promise.all([
    fetchKuotaByKecamatanLive(primaryKecamatanId),
    fetchKuotaByKecamatanLive(),
  ]);

  const initialKuota = kecamatanKuota.length > 0 ? kecamatanKuota : allKuota;

  return (
    <PerencanaTanamClient
      initialLahan={liveLahan.map((l) => ({
        id: l.id,
        namaPetak: l.namaPetak,
        kecamatanId: l.kecamatanId,
        kecamatan: l.kecamatan,
        luasHa: l.luasHa,
        sisaLuasHa: l.sisaLuasHa,
      }))}
      initialKuota={initialKuota}
    />
  );
}

export default function PerencanaTanamPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <PerencanaTanamGuard />
    </Suspense>
  );
}
