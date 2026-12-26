import { SkeletonBlock } from "@/components/ui";

export default function AuthLoading() {
  return (
    <div
      role="status"
      aria-label="Memuat halaman autentikasi"
      className="w-full max-w-[900px] rounded-[24px] bg-surface p-8 shadow-modal"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <SkeletonBlock className="h-[420px] w-full rounded-[20px]" />
        <div className="flex flex-col justify-center gap-4">
          <SkeletonBlock className="h-8 w-40" />
          <SkeletonBlock className="h-4 w-64" />
          <SkeletonBlock className="mt-2 h-12 w-full rounded-full" />
          <SkeletonBlock className="h-12 w-full rounded-full" />
          <SkeletonBlock className="mt-2 h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
