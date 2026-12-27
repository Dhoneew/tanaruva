"use client";

import * as React from "react";
import Image from "next/image";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

import { ScrollMaskFrame } from "@/components/motion/PublicMotion";

const SMOOTH_EXPO = [0.16, 1, 0.3, 1] as const;
const SECTION_HEADLINE =
  "Pantau kondisi pangan 33 kecamatan sebelum mulai tanam.";
const TYPE_SPEED_MS = 22;
const CURSOR_HIDE_MS = 400;

interface HeadlineToken {
  text: string;
  start: number;
  end: number;
}

const HEADLINE_TOKENS: HeadlineToken[] = (() => {
  const words = SECTION_HEADLINE.split(" ");
  const result: HeadlineToken[] = [];
  let cursor = 0;
  for (const word of words) {
    result.push({ text: word, start: cursor, end: cursor + word.length });
    cursor += word.length + 1;
  }
  return result;
})();

export interface ZonaDistribusiItem {
  readonly label: string;
  readonly persen: number;
  readonly barColor: string;
  readonly textColor: string;
}

export interface RingkasanPanganData {
  readonly totalLuasAktifHa: number;
  readonly komoditasTerpantau: number;
  readonly wilayahSurplus: number;
  readonly wilayahDefisit: number;
  readonly statusNeraca: string;
  readonly distribusiZona: readonly ZonaDistribusiItem[];
}

function makeZeroMask(target: string): string {
  return target.replace(/\d/g, "0");
}

/**
 * ScrambleNumber — Efek acak digit 0-9 (~40ms) berbasis requestAnimationFrame
 * yang mengunci digit satu per satu dari kiri ke kanan hingga angka asli (~850ms).
 * Tanda titik (.), simbol %, dan satuan tetap di tempatnya agar lebar teks tidak goyang.
 */
function ScrambleNumber({
  target,
  suffix = "",
  active,
  reduced,
  delayMs = 0,
  durationMs = 850,
}: {
  target: string;
  suffix?: string;
  active: boolean;
  reduced: boolean;
  delayMs?: number;
  durationMs?: number;
}) {
  const [display, setDisplay] = React.useState<string>(() =>
    makeZeroMask(target)
  );

  React.useEffect(() => {
    if (reduced || !active) return;

    const chars = Array.from(target);
    const digitPositions: number[] = [];
    for (let i = 0; i < chars.length; i++) {
      if (chars[i] >= "0" && chars[i] <= "9") {
        digitPositions.push(i);
      }
    }

    const digitCount = digitPositions.length;
    if (digitCount === 0) return;

    let rafId = 0;
    let lastTick = 0;
    let seed = 17 + delayMs;
    const startAt = performance.now() + delayMs;

    const step = (now: number) => {
      if (now < startAt) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      const elapsed = now - startAt;
      const progress = Math.min(1, elapsed / durationMs);

      if (progress >= 1) {
        setDisplay(target);
        return;
      }

      if (now - lastTick >= 40) {
        lastTick = now;
        const lockedCount = Math.floor(progress * digitCount);
        const out = [...chars];

        for (let d = lockedCount; d < digitCount; d++) {
          const pos = digitPositions[d];
          seed = (seed * 1103515245 + 12345) & 0x7fffffff;
          out[pos] = String(seed % 10);
        }

        setDisplay(out.join(""));
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, delayMs, durationMs, reduced, target]);

  const shown = reduced ? target : active ? display : makeZeroMask(target);

  return (
    <span className="tabular-nums">
      {shown}
      {suffix}
    </span>
  );
}

/**
 * AutoTypeHeading — Judul mengetik otomatis huruf demi huruf (~22ms/huruf)
 * dengan penahan ruang `invisible` + lapisan ketik `absolute inset-0` (CLS = 0).
 */
function AutoTypeHeading({
  active,
  reduced,
  className,
}: {
  active: boolean;
  reduced: boolean;
  className: string;
}) {
  const [typedCount, setTypedCount] = React.useState<number>(0);
  const [cursorDone, setCursorDone] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (reduced || !active) return;

    let current = 0;
    let hideTimer: number | null = null;

    const intervalId = window.setInterval(() => {
      current += 1;
      setTypedCount(current);

      if (current >= SECTION_HEADLINE.length) {
        window.clearInterval(intervalId);
        hideTimer = window.setTimeout(() => {
          setCursorDone(true);
        }, CURSOR_HIDE_MS);
      }
    }, TYPE_SPEED_MS);

    return () => {
      window.clearInterval(intervalId);
      if (hideTimer !== null) {
        window.clearTimeout(hideTimer);
      }
    };
  }, [active, reduced]);

  if (reduced) {
    return <h2 className={className}>{SECTION_HEADLINE}</h2>;
  }

  const shownCount = active ? typedCount : 0;
  const showCursor = active && !cursorDone;

  return (
    <h2
      aria-label={SECTION_HEADLINE}
      className={["relative", className].join(" ")}
    >
      {/* Penahan ruang penuh agar tinggi baris 100% stabil (CLS = 0) */}
      <span aria-hidden="true" className="invisible block select-none">
        {SECTION_HEADLINE}
      </span>

      {/* Lapisan teks ketik di atas penahan ruang */}
      <span aria-hidden="true" className="absolute inset-0 block">
        {HEADLINE_TOKENS.map((token, idx) => {
          const localCount = Math.max(
            0,
            Math.min(token.text.length, shownCount - token.start)
          );
          const hasCursor =
            showCursor &&
            shownCount >= token.start &&
            shownCount <= token.end;

          return (
            <React.Fragment key={token.text}>
              <span className="inline-block whitespace-nowrap">
                <span>{token.text.slice(0, localCount)}</span>
                {hasCursor ? (
                  <span className="relative inline-block w-0 align-baseline">
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [1, 1, 0, 0] }}
                      transition={{
                        duration: 0.7,
                        repeat: Infinity,
                        ease: "linear",
                        times: [0, 0.48, 0.52, 1],
                      }}
                      className="absolute -bottom-[0.06em] left-[1px] inline-block h-[0.86em] w-[2.5px] rounded-full bg-forest"
                    />
                  </span>
                ) : null}
                <span className="invisible">
                  {token.text.slice(localCount)}
                </span>
              </span>
              {idx < HEADLINE_TOKENS.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}
      </span>
    </h2>
  );
}

/**
 * Panel Kanan Terpadu (dipakai bersama oleh Desktop Split Reveal & Mobile/Compact)
 * Memastikan 100% tampilan visual FigCraft identik di semua layar.
 */
function RingkasanRightContent({
  data,
  revealed,
  reduced,
  headingClassName,
  compact = false,
}: {
  data: RingkasanPanganData;
  revealed: boolean;
  reduced: boolean;
  headingClassName: string;
  compact?: boolean;
}) {
  const luasFormatted = data.totalLuasAktifHa.toLocaleString("id-ID");
  const itemInitial = reduced ? false : { opacity: 0, y: 12 };
  const itemAnimate =
    reduced || revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 };

  return (
    <>
      <div className={compact ? "flex flex-col gap-1.5" : "flex flex-col gap-3"}>
        <motion.p
          initial={itemInitial}
          animate={itemAnimate}
          transition={{ duration: 0.5, delay: 0, ease: SMOOTH_EXPO }}
          className={
            compact
              ? "text-[10.5px] font-bold tracking-wider text-forest uppercase sm:text-xs"
              : "text-xs font-bold tracking-wider text-forest uppercase"
          }
        >
          RINGKASAN KONDISI PANGAN KABUPATEN MALANG
        </motion.p>

        <AutoTypeHeading
          active={revealed}
          reduced={reduced}
          className={headingClassName}
        />

        <motion.p
          initial={itemInitial}
          animate={itemAnimate}
          transition={{ duration: 0.54, delay: 0.08, ease: SMOOTH_EXPO }}
          className={
            compact
              ? "max-w-xl text-xs leading-relaxed text-ink-muted sm:text-sm"
              : "max-w-xl text-base leading-relaxed text-ink-muted"
          }
        >
          Lihat luas tanam aktif, wilayah surplus, dan daerah defisit secara
          langsung sebelum menentukan komoditas musim berikutnya.
        </motion.p>
      </div>

      <div className={compact ? "flex flex-col gap-2" : "flex flex-col gap-3.5"}>
        {/* Baris 1: 3 Kartu Metrik Hijau Lembut */}
        <div
          className={
            compact
              ? "grid grid-cols-3 gap-2"
              : "grid grid-cols-1 gap-3 sm:grid-cols-3"
          }
        >
          <motion.div
            initial={itemInitial}
            animate={itemAnimate}
            transition={{ duration: 0.54, delay: 0.14, ease: SMOOTH_EXPO }}
            className={[
              "bg-sage/75 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-card-sm",
              compact ? "rounded-[14px] p-2.5 sm:p-3.5" : "rounded-[16px] p-4",
            ].join(" ")}
          >
            <p
              className={[
                "font-display font-bold text-ink tabular-nums",
                compact ? "text-sm leading-tight sm:text-xl" : "text-2xl",
              ].join(" ")}
            >
              <ScrambleNumber
                target={luasFormatted}
                suffix=" ha"
                active={revealed}
                reduced={reduced}
                delayMs={120}
              />
            </p>
            <p
              className={[
                "font-medium text-ink-muted",
                compact ? "mt-0.5 text-[10px] leading-tight sm:text-xs" : "mt-1 text-xs",
              ].join(" ")}
            >
              Total luas tanam aktif
            </p>
          </motion.div>

          <motion.div
            initial={itemInitial}
            animate={itemAnimate}
            transition={{ duration: 0.54, delay: 0.2, ease: SMOOTH_EXPO }}
            className={[
              "bg-sage/75 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-card-sm",
              compact ? "rounded-[14px] p-2.5 sm:p-3.5" : "rounded-[16px] p-4",
            ].join(" ")}
          >
            <p
              className={[
                "font-display font-bold text-ink tabular-nums",
                compact ? "text-sm leading-tight sm:text-xl" : "text-2xl",
              ].join(" ")}
            >
              <ScrambleNumber
                target={String(data.komoditasTerpantau)}
                suffix={compact ? " kom." : " komoditas"}
                active={revealed}
                reduced={reduced}
                delayMs={180}
              />
            </p>
            <p
              className={[
                "font-medium text-ink-muted",
                compact ? "mt-0.5 text-[10px] leading-tight sm:text-xs" : "mt-1 text-xs",
              ].join(" ")}
            >
              Komoditas terpantau
            </p>
          </motion.div>

          <motion.div
            initial={itemInitial}
            animate={itemAnimate}
            transition={{ duration: 0.54, delay: 0.26, ease: SMOOTH_EXPO }}
            className={[
              "bg-lime-soft/75 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-card-sm",
              compact ? "rounded-[14px] p-2.5 sm:p-3.5" : "rounded-[16px] p-4",
            ].join(" ")}
          >
            <p
              className={[
                "font-display font-bold text-ink tabular-nums",
                compact ? "text-sm leading-tight sm:text-xl" : "text-2xl",
              ].join(" ")}
            >
              <ScrambleNumber
                target={String(data.wilayahSurplus)}
                suffix={compact ? " kec." : " kecamatan"}
                active={revealed}
                reduced={reduced}
                delayMs={240}
              />
            </p>
            <p
              className={[
                "font-medium text-ink-muted",
                compact ? "mt-0.5 text-[10px] leading-tight sm:text-xs" : "mt-1 text-xs",
              ].join(" ")}
            >
              Wilayah surplus
            </p>
          </motion.div>
        </div>

        {/* Baris 2: Wilayah Defisit + Status Neraca */}
        <div
          className={
            compact ? "grid grid-cols-2 gap-2" : "grid grid-cols-1 gap-3 sm:grid-cols-2"
          }
        >
          <motion.div
            initial={itemInitial}
            animate={itemAnimate}
            transition={{ duration: 0.54, delay: 0.32, ease: SMOOTH_EXPO }}
            className={[
              "bg-penuh-bg transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-card-sm",
              compact ? "rounded-[14px] p-2.5 sm:p-3.5" : "rounded-[16px] p-4",
            ].join(" ")}
          >
            <p
              className={[
                "font-display font-bold text-penuh-text tabular-nums",
                compact ? "text-base leading-tight sm:text-xl" : "text-2xl",
              ].join(" ")}
            >
              <ScrambleNumber
                target={String(data.wilayahDefisit)}
                suffix={compact ? " kec." : " kecamatan"}
                active={revealed}
                reduced={reduced}
                delayMs={300}
              />
            </p>
            <p
              className={[
                "font-medium text-penuh-text/85",
                compact ? "mt-0.5 text-[10px] sm:text-xs" : "mt-1 text-xs",
              ].join(" ")}
            >
              Wilayah defisit
            </p>
          </motion.div>

          <motion.div
            initial={itemInitial}
            animate={itemAnimate}
            transition={{ duration: 0.54, delay: 0.38, ease: SMOOTH_EXPO }}
            className={[
              "bg-surface shadow-card-sm transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-card-sm",
              compact ? "rounded-[14px] p-2.5 sm:p-3.5" : "rounded-[16px] p-4",
            ].join(" ")}
          >
            <p
              className={[
                "font-display font-bold text-ink",
                compact ? "text-base leading-tight sm:text-xl" : "text-2xl",
              ].join(" ")}
            >
              {data.statusNeraca}
            </p>
            <p
              className={[
                "font-medium text-ink-muted",
                compact ? "mt-0.5 text-[10px] sm:text-xs" : "mt-1 text-xs",
              ].join(" ")}
            >
              Status neraca pangan wilayah
            </p>
          </motion.div>
        </div>

        {/* Baris 3: 3 Progress Bar Zona Otomatis (scaleX 0 -> 1, 0.95s, stagger 0.12s) + Scramble % */}
        <motion.div
          initial={itemInitial}
          animate={itemAnimate}
          transition={{ duration: 0.54, delay: 0.44, ease: SMOOTH_EXPO }}
          className={[
            "flex flex-col bg-surface shadow-card-sm",
            compact ? "gap-2 rounded-[14px] p-3 sm:p-4" : "gap-3 rounded-[16px] p-5",
          ].join(" ")}
        >
          {data.distribusiZona.map((zona, idx) => (
            <div
              key={zona.label}
              className={
                compact
                  ? "grid grid-cols-[142px_1fr_36px] items-center gap-2 sm:grid-cols-[156px_1fr_44px]"
                  : "grid grid-cols-[148px_1fr_44px] items-center gap-3 sm:grid-cols-[164px_1fr_48px]"
              }
            >
              <span className="truncate text-xs font-semibold text-ink sm:text-[13px]">
                {zona.label}
              </span>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-sage">
                {reduced ? (
                  <div
                    style={{ width: `${zona.persen}%` }}
                    className={["h-full rounded-full", zona.barColor].join(" ")}
                  />
                ) : (
                  <motion.div
                    style={{ width: `${zona.persen}%` }}
                    initial={{ scaleX: 0 }}
                    animate={revealed ? { scaleX: 1 } : { scaleX: 0 }}
                    transition={{
                      duration: 0.95,
                      delay: 0.28 + idx * 0.12,
                      ease: SMOOTH_EXPO,
                    }}
                    className={[
                      "h-full origin-left rounded-full will-change-transform",
                      zona.barColor,
                    ].join(" ")}
                  />
                )}
              </div>
              <span
                className={[
                  "text-right text-xs font-bold tabular-nums sm:text-[13px]",
                  zona.textColor,
                ].join(" ")}
              >
                <ScrambleNumber
                  target={String(zona.persen)}
                  suffix="%"
                  active={revealed}
                  reduced={reduced}
                  delayMs={280 + idx * 120}
                  durationMs={850}
                />
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </>
  );
}

/**
 * Mode Desktop (>= 1024px): Scroll-Driven Split Reveal dengan useSpring licin
 * + pemicu sekali jalan hasRevealed (smoothProgress >= 0.32) untuk Auto-Typewriter,
 * ScrambleNumber, dan pengisian 3 progress bar otomatis.
 */
function DesktopSplitReveal({ data }: { data: RingkasanPanganData }) {
  const outerRef = React.useRef<HTMLDivElement | null>(null);
  const gridRef = React.useRef<HTMLDivElement | null>(null);
  const photoRef = React.useRef<HTMLDivElement | null>(null);

  const [centerOffsetPx, setCenterOffsetPx] = React.useState<number>(380);
  const [hasRevealed, setHasRevealed] = React.useState<boolean>(false);
  const [rightInteractive, setRightInteractive] = React.useState<boolean>(false);

  React.useEffect(() => {
    const grid = gridRef.current;
    const photo = photoRef.current;
    if (!grid || !photo) return;

    const ro = new ResizeObserver(() => {
      const next = Math.max(0, (grid.clientWidth - photo.offsetWidth) / 2);
      setCenterOffsetPx(next);
    });

    ro.observe(grid);
    ro.observe(photo);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  // Haluskan gerak scroll agar pergeseran foto & panel kanan terasa licin
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });

  // Foto di tengah (0 -> 0.12) lalu geser licin ke kolom kiri (0.12 -> 0.58)
  const photoX = useTransform(
    smoothProgress,
    [0, 0.12, 0.58],
    [centerOffsetPx, centerOffsetPx, 0]
  );
  const photoScale = useTransform(
    smoothProgress,
    [0, 0.12, 0.58],
    [1.03, 1.03, 1]
  );

  // Panel kanan keluar dari balik foto ke kanan
  const rightX = useTransform(smoothProgress, [0.12, 0.58], ["-28%", "0%"]);
  const rightClipPath = useTransform(
    smoothProgress,
    [0.12, 0.58],
    ["inset(-6% 100% -6% -4%)", "inset(-6% -4% -6% -4%)"]
  );
  const rightOpacity = useTransform(smoothProgress, [0.12, 0.3], [0, 1]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (latest >= 0.32) {
      setHasRevealed(true);
    }
    const canInteract = latest >= 0.3;
    setRightInteractive((prev) => (prev === canInteract ? prev : canInteract));
  });

  return (
    <div ref={outerRef} className="relative hidden h-[210vh] w-full lg:block">
      <div className="sticky top-[76px] flex h-[calc(100svh-84px)] min-h-[600px] w-full items-center">
        <div className="mx-auto w-full max-w-[1360px] px-8">
          <div
            ref={gridRef}
            className="relative grid grid-cols-12 items-stretch gap-10"
          >
            {/* Kolom Kiri (z-20): Foto Petani mulai dari tengah -> bergeser ke kiri */}
            <motion.div
              ref={photoRef}
              style={{ x: photoX, scale: photoScale }}
              className="relative z-20 col-span-5 min-h-[500px] overflow-hidden rounded-[28px] bg-sage shadow-card will-change-transform"
            >
              <Image
                src="/images/petani-malang-portrait.jpg"
                alt="Petani Kabupaten Malang memeriksa tanaman kubis di lereng pegunungan"
                fill
                sizes="520px"
                className="object-cover"
              />
              <div className="absolute bottom-5 left-5 z-10 rounded-[16px] bg-surface/95 px-4 py-3 shadow-card-sm">
                <p className="text-sm font-bold text-ink">Kabupaten Malang</p>
                <p className="text-xs text-ink-muted">
                  33 kecamatan terpantau harian
                </p>
              </div>
            </motion.div>

            {/* Kolom Kanan (z-10): Keluar dari balik foto + Auto-Typewriter, Scramble & Bar */}
            <motion.div
              style={{
                x: rightX,
                clipPath: rightClipPath,
                opacity: rightOpacity,
              }}
              className={[
                "relative z-10 col-span-7 flex flex-col justify-between gap-6 will-change-transform",
                rightInteractive ? "pointer-events-auto" : "pointer-events-none",
              ].join(" ")}
            >
              <RingkasanRightContent
                data={data}
                revealed={hasRevealed}
                reduced={false}
                headingClassName="font-display text-[38px] font-bold leading-[1.12] text-ink"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Mode Mobile/Tablet (< 1024px): Scroll-Driven Split Reveal vertikal yang seragam
 * dengan koreografi desktop — foto petani mulai di tengah layar, lalu bergeser naik
 * membuka panel teks Auto-Typewriter, ScrambleNumber, dan 3 progress bar otomatis.
 */
function MobileSplitReveal({ data }: { data: RingkasanPanganData }) {
  const outerRef = React.useRef<HTMLDivElement | null>(null);
  const [hasRevealed, setHasRevealed] = React.useState<boolean>(false);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });

  const photoY = useTransform(smoothProgress, [0, 0.12, 0.56], [120, 120, 0]);
  const photoScale = useTransform(
    smoothProgress,
    [0, 0.12, 0.56],
    [1.06, 1.06, 1]
  );

  const panelY = useTransform(smoothProgress, [0.12, 0.56], [-44, 0]);
  const panelClipPath = useTransform(
    smoothProgress,
    [0.12, 0.56],
    ["inset(100% -4% -4% -4%)", "inset(-4% -4% -4% -4%)"]
  );
  const panelOpacity = useTransform(smoothProgress, [0.12, 0.3], [0, 1]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (latest >= 0.28) {
      setHasRevealed(true);
    }
  });

  return (
    <div ref={outerRef} className="relative block h-[185vh] w-full lg:hidden">
      <div className="sticky top-[76px] flex h-[calc(100svh-76px)] min-h-[590px] w-full items-center overflow-hidden px-4 py-3 sm:px-8">
        <div className="mx-auto flex w-full max-w-[680px] flex-col gap-3.5">
          {/* Foto Petani (z-20): mulai terpusat di tengah layar -> meluncur naik membuka panel metrik */}
          <motion.div
            style={{ y: photoY, scale: photoScale }}
            className="relative z-20 h-[176px] w-full shrink-0 overflow-hidden rounded-[22px] bg-sage shadow-card will-change-transform sm:h-[230px] sm:rounded-[26px]"
          >
            <Image
              src="/images/petani-malang-portrait.jpg"
              alt="Petani Kabupaten Malang memeriksa tanaman kubis di lereng pegunungan"
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-cover"
            />
            <div className="absolute bottom-3 left-3 z-10 rounded-[12px] bg-surface/95 px-3 py-2 shadow-card-sm sm:bottom-4 sm:left-4 sm:rounded-[14px] sm:px-3.5 sm:py-2.5">
              <p className="text-xs font-bold text-ink sm:text-sm">
                Kabupaten Malang
              </p>
              <p className="text-[11px] text-ink-muted sm:text-xs">
                33 kecamatan terpantau harian
              </p>
            </div>
          </motion.div>

          {/* Panel Bawah (z-10): Keluar dari balik foto + Auto-Typewriter, Scramble & 3 Bar */}
          <motion.div
            style={{
              y: panelY,
              clipPath: panelClipPath,
              opacity: panelOpacity,
            }}
            className="relative z-10 flex flex-col justify-between gap-3 will-change-transform"
          >
            <RingkasanRightContent
              data={data}
              revealed={hasRevealed}
              reduced={false}
              compact
              headingClassName="font-display text-[21px] font-bold leading-[1.18] text-ink sm:text-3xl"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/**
 * Mode aksesibilitas khusus prefers-reduced-motion:
 * Layout statis tanpa sticky scroll.
 */
function CompactRingkasanSection({
  data,
  reduced,
}: {
  data: RingkasanPanganData;
  reduced: boolean;
}) {
  const triggerRef = React.useRef<HTMLDivElement | null>(null);
  const isInView = useInView(triggerRef, { once: true, amount: "some" });
  const revealed = reduced || isInView;

  return (
    <div className="mx-auto block w-full max-w-[1360px] px-4 py-12 sm:px-8 sm:py-16">
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
        <ScrollMaskFrame
          radiusPx={24}
          className="relative min-h-[280px] overflow-hidden rounded-[24px] bg-sage shadow-card sm:min-h-[380px] sm:rounded-[28px] lg:col-span-5 lg:min-h-[500px]"
          overlay={
            <div className="absolute bottom-4 left-4 z-10 rounded-[14px] bg-surface/95 px-3.5 py-2.5 shadow-card-sm sm:bottom-5 sm:left-5 sm:rounded-[16px] sm:px-4 sm:py-3">
              <p className="text-sm font-bold text-ink">Kabupaten Malang</p>
              <p className="text-xs text-ink-muted">
                33 kecamatan terpantau harian
              </p>
            </div>
          }
        >
          <Image
            src="/images/petani-malang-portrait.jpg"
            alt="Petani Kabupaten Malang memeriksa tanaman kubis di lereng pegunungan"
            fill
            sizes="(max-width: 1024px) 100vw, 520px"
            className="object-cover"
          />
        </ScrollMaskFrame>

        <div
          ref={triggerRef}
          className="flex flex-col justify-between gap-5 sm:gap-6 lg:col-span-7"
        >
          <RingkasanRightContent
            data={data}
            revealed={revealed}
            reduced={reduced}
            headingClassName="font-display text-2xl font-bold leading-tight text-ink sm:text-[38px] sm:leading-[1.12]"
          />
        </div>
      </div>
    </div>
  );
}

/**
 * RingkasanPanganSplitScroll — Split-Scroll Reveal aktif di Desktop, Tablet, dan Mobile
 * (hanya beralih ke layout statis saat prefers-reduced-motion aktif).
 */
export function RingkasanPanganSplitScroll({
  data,
}: {
  data: RingkasanPanganData;
}) {
  const prefersReduced = useReducedMotion() ?? false;

  return (
    <section className="relative w-full overflow-x-clip">
      {!prefersReduced ? (
        <>
          <DesktopSplitReveal data={data} />
          <MobileSplitReveal data={data} />
        </>
      ) : (
        <CompactRingkasanSection data={data} reduced={prefersReduced} />
      )}
    </section>
  );
}
