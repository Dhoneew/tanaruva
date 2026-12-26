import * as React from "react";

export function SkeletonBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={["skeleton-shimmer rounded-[12px]", className].join(" ")}
    />
  );
}

export interface SkeletonCardProps {
  variant?: "kpi" | "list" | "chart";
  className?: string;
}

/**
 * Kartu Skeleton Loading bergaya Tanaruva (Layar 08 & 09 FigCraft):
 * Permukaan krem #FFFBF5 borderless dengan blok shimmer hangat #E6E4DA.
 */
export function SkeletonCard({
  variant = "kpi",
  className = "",
}: SkeletonCardProps) {
  if (variant === "list") {
    return (
      <div
        aria-hidden="true"
        className={[
          "flex flex-col gap-4 rounded-[20px] bg-surface p-6 shadow-card-sm",
          className,
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-4">
          <SkeletonBlock className="h-5 w-52" />
          <SkeletonBlock className="h-4 w-28" />
        </div>
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="grid grid-cols-1 gap-2 rounded-[14px] bg-surface-soft/70 p-3.5 sm:grid-cols-[1.4fr_1.1fr_auto] sm:items-center sm:gap-4"
            >
              <SkeletonBlock className="h-4 w-44" />
              <SkeletonBlock className="h-4 w-36" />
              <SkeletonBlock className="h-7 w-28 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "chart") {
    return (
      <div
        aria-hidden="true"
        className={[
          "flex flex-col gap-5 rounded-[20px] bg-surface p-6 shadow-card-sm",
          className,
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <SkeletonBlock className="h-5 w-44" />
            <SkeletonBlock className="h-3.5 w-32" />
          </div>
          <SkeletonBlock className="h-8 w-24 rounded-full" />
        </div>
        <div className="flex h-44 items-end gap-3 pt-4">
          {[42, 58, 70, 52, 64, 78, 60, 84, 74, 92].map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className="skeleton-shimmer flex-1 rounded-t-full"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={[
        "flex flex-col gap-3 rounded-[20px] bg-surface p-5 shadow-card-sm",
        className,
      ].join(" ")}
    >
      <SkeletonBlock className="h-3.5 w-28" />
      <SkeletonBlock className="h-8 w-32" />
      <div className="flex items-center gap-2 pt-1">
        <SkeletonBlock className="h-5 w-16 rounded-full" />
        <SkeletonBlock className="h-3.5 w-24" />
      </div>
      <SkeletonBlock className="mt-1 h-3.5 w-24" />
    </div>
  );
}

/**
 * Skeleton penuh untuk rute (dasbor)/loading.tsx (Layar 08 FigCraft).
 */
export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat dasbor Tanaruva"
      className="mx-auto flex w-full max-w-[1360px] flex-col gap-6 px-4 py-6 sm:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <SkeletonBlock className="h-8 w-56" />
          <SkeletonBlock className="h-4 w-72" />
        </div>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-11 w-28 rounded-full" />
          <SkeletonBlock className="h-11 w-44 rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SkeletonCard variant="kpi" />
        <SkeletonCard variant="kpi" />
        <SkeletonCard variant="kpi" />
        <SkeletonCard variant="kpi" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SkeletonCard variant="chart" className="lg:col-span-5" />
        <SkeletonCard variant="chart" className="lg:col-span-7" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SkeletonCard variant="list" className="lg:col-span-8" />
        <SkeletonCard variant="chart" className="lg:col-span-4" />
      </div>
    </div>
  );
}

/**
 * Skeleton penuh untuk Peta Pangan (Layar 09 FigCraft).
 */
export function MapSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat Peta Pangan Kabupaten Malang"
      className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-surface p-5 shadow-card-sm">
        <div className="flex flex-wrap items-center gap-3">
          <SkeletonBlock className="h-10 w-36 rounded-full" />
          <SkeletonBlock className="h-10 w-36 rounded-full" />
          <SkeletonBlock className="h-10 w-44 rounded-full" />
        </div>
        <SkeletonBlock className="h-10 w-32 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-[24px] bg-surface p-6 shadow-card-sm lg:col-span-8">
          <SkeletonBlock className="h-[460px] w-full rounded-[16px]" />
        </div>
        <div className="flex flex-col gap-3 rounded-[24px] bg-surface p-6 shadow-card-sm lg:col-span-4">
          <SkeletonBlock className="h-4 w-44" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <SkeletonBlock key={i} className="h-14 w-full rounded-[14px]" />
          ))}
        </div>
      </div>
    </div>
  );
}
