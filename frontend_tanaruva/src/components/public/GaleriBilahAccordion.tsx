"use client";

import * as React from "react";
import Image from "next/image";

export interface GaleriBilahItem {
  readonly wilayah: string;
  readonly judul: string;
  readonly gambar: string;
}

interface GaleriBilahAccordionProps {
  items: readonly GaleriBilahItem[];
  autoRotateMs?: number;
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

/**
 * GaleriBilahAccordion — Expanding Strip Accordion (.bilah) 100% berbasis CSS transition & React state.
 * Desktop (>= 768px): 6 bilah horizontal melebar halus (flex-grow 1 -> 5.5).
 * Mobile (< 768px): 6 strip vertikal rapi (min-h-48px, bilah aktif flex-grow 4.5).
 */
export function GaleriBilahAccordion({
  items,
  autoRotateMs = 4500,
}: GaleriBilahAccordionProps) {
  const count = items.length;
  const [activeIndex, setActiveIndex] = React.useState<number>(0);
  const [userStopped, setUserStopped] = React.useState<boolean>(false);

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const isInViewRef = React.useRef<boolean>(false);

  const prefersReduced = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  // Memantau visibilitas di layar agar auto-rotate hanya berjalan saat terlihat
  React.useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const io = new IntersectionObserver(
      (entries) => {
        isInViewRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Auto-rotate tiap 4,5 detik; berhenti permanen begitu pengguna klik bilah atau saat reduced-motion aktif
  React.useEffect(() => {
    if (userStopped || prefersReduced || autoRotateMs <= 0 || count <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.hidden || !isInViewRef.current) return;
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoRotateMs);

    return () => window.clearInterval(timer);
  }, [autoRotateMs, count, prefersReduced, userStopped]);

  const handleSelect = (idx: number) => {
    setActiveIndex(idx);
    setUserStopped(true);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      handleSelect((idx + 1) % count);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      handleSelect((idx - 1 + count) % count);
    }
  };

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label="Galeri 6 potret lapangan pertanian Kabupaten Malang"
      className="mt-10 flex h-[560px] w-full flex-col gap-2 overflow-hidden md:mt-12 md:h-[480px] md:flex-row lg:h-[540px]"
    >
      {items.map((item, idx) => {
        const isActive = idx === activeIndex;
        const nomor = String(idx + 1).padStart(2, "0");

        return (
          <button
            key={item.wilayah}
            type="button"
            aria-pressed={isActive}
            aria-label={`${nomor} ${item.wilayah} — ${item.judul}`}
            onClick={() => handleSelect(idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={[
              "group relative min-h-[48px] min-w-0 shrink basis-0 overflow-hidden rounded-[22px] bg-surface-soft text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-lime",
              "transition-[flex-grow] duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
              isActive ? "grow-[4.5] md:grow-[5.5]" : "grow",
            ].join(" ")}
          >
            {/* Foto Lapangan Full-Bleed */}
            <Image
              src={item.gambar}
              alt={`${item.wilayah} — ${item.judul}`}
              fill
              sizes="(max-width: 767px) 100vw, 680px"
              className={[
                "object-cover transition-[filter,transform] duration-700 ease-out motion-reduce:transition-none",
                isActive
                  ? "scale-100 filter-none"
                  : "scale-[1.03] saturate-[0.55] brightness-[0.72] group-hover:saturate-100 group-hover:brightness-100",
              ].join(" ")}
            />

            {/* Gradasi tinta lembut (#11120D) saat bilah tertutup agar label #FFFBF5 tetap terbaca jelas */}
            <span
              aria-hidden="true"
              className={[
                "pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-ink/65 via-ink/20 to-transparent transition-opacity duration-700",
                isActive ? "opacity-0" : "opacity-100",
              ].join(" ")}
            />

            {/* Badge Nomor Sudut Kiri Atas (48x48px, rounded-br-[16px]) */}
            <span
              aria-hidden="true"
              className={[
                "absolute top-0 left-0 z-20 flex h-12 w-12 items-center justify-center rounded-br-[16px] font-display text-sm font-bold tabular-nums transition-colors duration-500",
                isActive
                  ? "bg-lime text-ink"
                  : "bg-forest text-surface",
              ].join(" ")}
            >
              {nomor}
            </span>

            {/* Label Vertikal saat Tertutup (Desktop >= 768px) */}
            <span
              aria-hidden="true"
              style={{ writingMode: "vertical-rl", rotate: "180deg" }}
              className={[
                "pointer-events-none absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap font-display text-base font-semibold tracking-wide text-surface transition-opacity duration-500 md:block",
                isActive ? "opacity-0" : "opacity-100",
              ].join(" ")}
            >
              {item.wilayah}
            </span>

            {/* Label Horizontal saat Tertutup (Mobile < 768px) */}
            <span
              aria-hidden="true"
              className={[
                "pointer-events-none absolute top-1/2 left-15 z-20 flex -translate-y-1/2 items-center gap-2 pr-4 transition-opacity duration-300 md:hidden",
                isActive ? "opacity-0" : "opacity-100",
              ].join(" ")}
            >
              <span className="truncate font-display text-sm font-semibold text-surface">
                {item.wilayah}
              </span>
            </span>

            {/* Panel Keterangan Kiri Bawah saat Terbuka (#FFFBF5, geser dari kiri) */}
            <div
              className={[
                "absolute bottom-0 left-0 z-20 max-w-[calc(100%-24px)] rounded-tr-[18px] bg-surface px-5 py-3.5 shadow-card-sm transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                isActive
                  ? "translate-x-0 opacity-100 delay-300"
                  : "pointer-events-none -translate-x-full opacity-0 delay-0",
              ].join(" ")}
            >
              <p className="font-display text-base font-bold leading-snug text-ink sm:text-lg">
                {item.wilayah}
              </p>
              <p className="mt-0.5 text-xs font-medium leading-snug text-ink-muted sm:text-sm">
                {item.judul}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
