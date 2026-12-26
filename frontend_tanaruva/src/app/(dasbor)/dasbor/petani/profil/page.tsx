import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfilPetaniClient } from "@/components/dasbor/petani/ProfilPetaniClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Profil & Privasi Petani",
};

async function ProfilPetaniGuard() {
  const session = await requireRole(["petani"]);
  return <ProfilPetaniClient profile={session.profile} />;
}

export default function ProfilPetaniPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProfilPetaniGuard />
    </Suspense>
  );
}
