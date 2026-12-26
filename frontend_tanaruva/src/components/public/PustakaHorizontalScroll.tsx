"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { SplitHeading } from "@/components/motion/TegalMentariMotion";
import { buttonVariants } from "@/components/ui";

export interface PustakaGuideCard {
  readonly kategori: string;
  readonly judul: string;
  readonly ringkasan: string;
  readonly gambar: string;
  readonly href: string;
}

interface PustakaHorizontalScrollProps {
  guides: readonly PustakaGuideCard[];
}

function formatStep(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function PustakaCardInner({
  guide,
  idx,
  isFeatured = false,
}: {
  guide: PustakaGuideCard;
  idx: number;
  isFeatured?: boolean;
}) {
  return (
    <>
      <div
        className={[
          "relative w-full overflow-hidden bg-surface-soft",
          isFeatured ? "h-52 xl:h-56" : "h-48 xl:h-52",
        ].join(" ")}
      >
        <Image
          src={guide.gambar}
          alt={guide.judul}
          fill
          sizes="(max-width: 640px) 84vw, (max-width: 1024px) 340px, 460px"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3.5 left-3.5 inline-flex items-center rounded-full bg-surface/95 px-2.5 py-1 font-display text-xs font-bold text-ink shadow-card-sm tabular-nums">
          {formatStep(idx)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
        <span className="text-[11px] font-bold tracking-wider text-forest uppercase">
          {guide.kategori}
        </span>
        <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-ink sm:text-xl">
          {guide.judul}
        </h3>
        <p className="text-sm leading-relaxed text-ink-muted">
          {guide.ringkasan}
        </p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-forest transition-transform duration-200 group-hover:translate-x-0.5">
          Baca panduan
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </>
  );
}

/**
 * Sub-komponen desktop terpisah agar useScroll({ target: outerRef })
 * selalu terikat pada elemen DOM yang aktif saat !prefersReduced.
 */
function DesktopStickyPustaka({
  guides,
}: {
  guides: readonly PustakaGuideCard[];
}) {
  const total = guides.length;
  const totalLabel = String(total).padStart(2, "0");

  const outerRef = React.useRef<HTMLDivElement | null>(null);
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);

  const [maxShift, setMaxShift] = React.useState<number>(760);
  const [activeIndex, setActiveIndex] = React.useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  // Mengukur jarak geser horizontal aktual agar kartu ke-4 berhenti presisi tanpa ruang kosong berlebih
  React.useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const ro = new ResizeObserver(() => {
      const shift = Math.max(0, track.scrollWidth - viewport.clientWidth);
      setMaxShift(shift);
    });

    ro.observe(viewport);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  const trackX = useTransform(scrollYProgress, [0.05, 0.95], [0, -maxShift]);
  const progressScaleX = useTransform(
    scrollYProgress,
    [0.05, 0.95],
    [1 / Math.max(1, total), 1]
  );

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const normalized = Math.max(0, Math.min(1, (latest - 0.05) / 0.9));
    const nextIndex = Math.min(
      total - 1,
      Math.max(0, Math.round(normalized * (total - 1)))
    );
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  });

  return (
    <div ref={outerRef} className="relative hidden h-[250vh] w-full lg:block">
      <div className="sticky top-0 flex h-screen w-full flex-col justify-center overflow-hidden pt-16">
        <div className="mx-auto flex w-full max-w-[1360px] items-center gap-10 px-8 xl:gap-12">
          {/* Kolom Kiri Tetap: Header Pustaka Tani + CTA + Indikator Progres */}
          <div className="flex w-[380px] shrink-0 flex-col items-start gap-5 xl:w-[420px]">
            <div>
              <p className="text-xs font-bold tracking-wider text-forest uppercase">
                PUSTAKA TANI
              </p>
              <SplitHeading
                text="Pustaka Tani: panduan budidaya, hama, dan pascapanen."
                as="h2"
                className="mt-2 font-display text-3xl font-bold leading-tight text-ink xl:text-[38px]"
              />
            </div>

            <Link
              href="/pustaka-tani"
              className={buttonVariants({
                variant: "primary",
                size: "md",
                className: "min-h-11 px-6",
              })}
            >
              Buka Pustaka Tani
            </Link>

            {/* Indikator Nomor (01 / 04 -> 04 / 04) + Progress Bar Tipis #11120D */}
            <div className="mt-3 flex w-full max-w-[280px] flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span>Gulir untuk menelusuri panduan</span>
                <span className="font-display font-bold text-ink tabular-nums">
                  {formatStep(activeIndex)} / {totalLabel}
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-divider">
                <motion.div
                  style={{ scaleX: progressScaleX }}
                  className="h-full w-full origin-left rounded-full bg-ink will-change-transform"
                />
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Rel Kartu Horizontal (kartu 1 fokus lebar + kartu berikut mengintip) */}
          <div
            ref={viewportRef}
            className="-mx-3 min-w-0 flex-1 overflow-hidden py-7"
          >
            <motion.div
              ref={trackRef}
              style={{ x: trackX }}
              className="flex w-max items-stretch gap-6 px-3 will-change-transform"
            >
              {guides.map((guide, idx) => {
                const isFirst = idx === 0;
                const isActive = idx === activeIndex;
                return (
                  <Link
                    key={guide.judul}
                    href={guide.href}
                    className={[
                      "group flex shrink-0 flex-col overflow-hidden rounded-[20px] bg-surface transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-card",
                      isFirst ? "w-[min(450px,38vw)]" : "w-[min(390px,33vw)]",
                      isActive ? "shadow-card" : "shadow-card-sm",
                    ].join(" ")}
                  >
                    <PustakaCardInner guide={guide} idx={idx} isFeatured={isFirst} />
                  </Link>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PustakaHorizontalScroll — Sticky Horizontal Scroll untuk Section Pustaka Tani di desktop (>= 1024px)
 * dan carousel geser horizontal alami (snap-x) untuk mobile/tablet (< 1024px) serta prefers-reduced-motion.
 */
export function PustakaHorizontalScroll({
  guides,
}: PustakaHorizontalScrollProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative w-full overflow-x-clip">
      {/* 1. Mode Desktop (>= 1024px, saat reduced-motion nonaktif): Sticky Horizontal Scroll */}
      {!prefersReduced ? <DesktopStickyPustaka guides={guides} /> : null}

      {/* 2. Mode Mobile/Tablet (< 1024px) atau prefers-reduced-motion: Carousel Horizontal Alami */}
      <div
        className={[
          "mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-8 sm:py-16",
          prefersReduced ? "block" : "block lg:hidden",
        ].join(" ")}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-forest uppercase">
              PUSTAKA TANI
            </p>
            <SplitHeading
              text="Pustaka Tani: panduan budidaya, hama, dan pascapanen."
              as="h2"
              className="mt-2 font-display text-3xl font-bold leading-tight text-ink sm:text-[38px]"
            />
          </div>
          <Link
            href="/pustaka-tani"
            className={buttonVariants({
              variant: "primary",
              size: "md",
              className: "min-h-11 self-start sm:self-auto",
            })}
          >
            Buka Pustaka Tani
          </Link>
        </div>

        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
          {guides.map((guide, idx) => (
            <Link
              key={guide.judul}
              href={guide.href}
              className="group flex w-[82vw] max-w-[340px] shrink-0 snap-start flex-col overflow-hidden rounded-[20px] bg-surface shadow-card-sm transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-card sm:w-[320px]"
            >
              <PustakaCardInner guide={guide} idx={idx} isFeatured={false} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
