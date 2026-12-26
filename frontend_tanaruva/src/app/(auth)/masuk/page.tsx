import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthSwitchShell } from "@/components/auth/AuthSwitchShell";
import { SkeletonBlock } from "@/components/ui";

export const metadata: Metadata = {
  title: "Masuk Akun",
  description:
    "Masuk ke akun Tanaruva untuk membuka dasbor Petani, Mitra Serap, atau Pemantau Pangan Kabupaten Malang.",
};

interface MasukPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function MasukContent({
  searchParams,
}: {
  searchParams: MasukPageProps["searchParams"];
}) {
  const params = await searchParams;
  return <AuthSwitchShell initialMode="masuk" nextPath={params.next} />;
}

export default function MasukPage({ searchParams }: MasukPageProps) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense
        fallback={
          <div className="mx-auto flex w-full max-w-[980px] flex-1 items-center justify-center p-6">
            <SkeletonBlock className="h-[680px] w-full rounded-[24px]" />
          </div>
        }
      >
        <MasukContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
