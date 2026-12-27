import { RingkasanPanganSplitScroll } from "@/components/public/RingkasanPanganSplitScroll";
import { SkeletonBlock } from "@/components/ui";
import { fetchRingkasanPanganLive } from "@/lib/public-api";

export function RingkasanPanganSkeleton() {
  return (
    <section
      role="status"
      aria-label="Memuat ringkasan kondisi pangan Kabupaten Malang"
      className="mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-8 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
        <SkeletonBlock className="min-h-[380px] rounded-[28px] lg:col-span-5 lg:min-h-[500px]" />
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="flex flex-col gap-3">
            <SkeletonBlock className="h-4 w-64 rounded-full" />
            <SkeletonBlock className="h-10 w-full max-w-xl rounded-[14px]" />
            <SkeletonBlock className="h-12 w-full max-w-lg rounded-[14px]" />
          </div>
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <SkeletonBlock className="h-[88px] rounded-[16px]" />
              <SkeletonBlock className="h-[88px] rounded-[16px]" />
              <SkeletonBlock className="h-[88px] rounded-[16px]" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SkeletonBlock className="h-[84px] rounded-[16px]" />
              <SkeletonBlock className="h-[84px] rounded-[16px]" />
            </div>
            <SkeletonBlock className="h-[118px] rounded-[16px]" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Server Component dengan Partial Prerendering ('use cache' + cacheLife)
 * Mengambil ringkasan agregat 33 kecamatan dan mengirimkannya ke Client Component
 * RingkasanPanganSplitScroll (Scroll-Driven Split Reveal 3 Fase).
 */
export async function RingkasanPanganAgregat() {
  const data = await fetchRingkasanPanganLive();

  return <RingkasanPanganSplitScroll data={data} />;
}
