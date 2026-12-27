import { Suspense } from "react";
import type { Metadata } from "next";
import {
  ManajemenLahanClient,
  type PetakLahan,
} from "@/components/dasbor/petani/ManajemenLahanClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import { fetchLahanPetaniLive } from "@/lib/dasbor-api";

export const metadata: Metadata = {
  title: "Manajemen Lahan & Kelompok Tani",
};

async function ManajemenLahanGuard() {
  const session = await requireRole(["petani"]);
  const liveLahan = await fetchLahanPetaniLive(session.accessToken);

  const mapped: PetakLahan[] = liveLahan.map((item) => ({
    id: item.id,
    namaPetak: item.namaPetak,
    kecamatan: item.kecamatan,
    desaBlok: item.desaBlok,
    luasHa: item.luasHa,
    komoditasAktif: item.komoditasAktif,
    statusVerifikasi:
      item.statusVerifikasi === "terverifikasi"
        ? "Terverifikasi PPL"
        : "Menunggu Verifikasi",
  }));

  return (
    <ManajemenLahanClient
      initialLahan={mapped}
      organisasi={session.profile.organisasi}
    />
  );
}

export default function ManajemenLahanPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ManajemenLahanGuard />
    </Suspense>
  );
}
