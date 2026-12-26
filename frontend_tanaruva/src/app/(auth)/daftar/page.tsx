import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthSwitchShell } from "@/components/auth/AuthSwitchShell";
import { SkeletonBlock } from "@/components/ui";

export const metadata: Metadata = {
  title: "Daftar Akun Baru",
  description:
    "Buat akun Tanaruva untuk bergabung sebagai Petani, Mitra Serap, atau Pemantau Pangan di Kabupaten Malang.",
};

interface DaftarPageProps {
  searchParams: Promise<{ peran?: string }>;
}

async function DaftarContent({
  searchParams,
}: {
  searchParams: DaftarPageProps["searchParams"];
}) {
  const params = await searchParams;
  return <AuthSwitchShell initialMode="daftar" peranAwal={params.peran} />;
}

export default function DaftarPage({ searchParams }: DaftarPageProps) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense
        fallback={
          <div className="mx-auto flex w-full max-w-[980px] flex-1 items-center justify-center p-6">
            <SkeletonBlock className="h-[680px] w-full rounded-[24px]" />
          </div>
        }
      >
        <DaftarContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
