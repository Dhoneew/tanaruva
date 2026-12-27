import { Suspense } from "react";
import type { Metadata } from "next";
import { PustakaCatalog } from "@/components/public/PustakaCatalog";
import { SkeletonBlock } from "@/components/ui";
import { fetchPustakaListLive } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Pustaka Tani Kabupaten Malang — Panduan Budidaya & Pascapanen",
  description:
    "Kumpulan panduan budidaya, pemilihan bibit, pemupukan, penanganan hama, dan sortasi pascapanen tervalidasi untuk petani Kabupaten Malang.",
  alternates: {
    canonical: "/pustaka-tani",
  },
};

async function PustakaCatalogContent() {
  const guides = await fetchPustakaListLive();
  return <PustakaCatalog guides={guides} />;
}

export default function PustakaTaniPage() {
  return (
    <main className="flex flex-1 flex-col bg-canvas">
      <Suspense
        fallback={
          <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-6 px-4 py-10 sm:px-8 md:grid-cols-2 lg:grid-cols-3">
            <SkeletonBlock className="h-80 rounded-[24px]" />
            <SkeletonBlock className="h-80 rounded-[24px]" />
            <SkeletonBlock className="h-80 rounded-[24px]" />
          </div>
        }
      >
        <PustakaCatalogContent />
      </Suspense>
    </main>
  );
}
