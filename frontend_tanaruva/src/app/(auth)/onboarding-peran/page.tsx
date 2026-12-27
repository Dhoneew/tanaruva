import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/auth/OnboardingFlow";
import { SkeletonBlock } from "@/components/ui";
import { getRoleHomePath, getSession } from "@/lib/dal";
import type { UserRole } from "@/lib/domain";

export const metadata: Metadata = {
  title: "Pilih Peran & Lengkapi Profil",
  description:
    "Pilih peran Petani, Mitra Serap, atau Pemantau Dinas & PPL untuk mulai menggunakan ekosistem Tanaruva.",
};

interface OnboardingPageProps {
  searchParams: Promise<{ peran?: string; nama?: string }>;
}

async function OnboardingContent({
  searchParams,
}: {
  searchParams: OnboardingPageProps["searchParams"];
}) {
  const session = await getSession();
  if (session?.onboardingSelesai) {
    redirect(getRoleHomePath(session.role));
  }

  const params = await searchParams;
  const validRoles: UserRole[] = ["petani", "mitra_serap", "pemantau"];
  const initialRole: UserRole = validRoles.includes(params.peran as UserRole)
    ? (params.peran as UserRole)
    : session?.role ?? "petani";

  return (
    <OnboardingFlow
      initialRole={initialRole}
      initialNama={params.nama ?? session?.profile.nama}
    />
  );
}

export default function OnboardingPeranPage({
  searchParams,
}: OnboardingPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 p-8">
          <SkeletonBlock className="h-14 w-full rounded-full" />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <SkeletonBlock className="h-64 rounded-[24px]" />
            <SkeletonBlock className="h-64 rounded-[24px]" />
            <SkeletonBlock className="h-64 rounded-[24px]" />
          </div>
        </div>
      }
    >
      <OnboardingContent searchParams={searchParams} />
    </Suspense>
  );
}
