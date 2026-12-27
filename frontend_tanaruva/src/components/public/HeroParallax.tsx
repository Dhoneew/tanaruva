"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { HeroFloatingLeaves } from "@/components/public/HeroFloatingLeaves";

const HERO_HEADLINE = "Tanam Tepat, Panen Terarah, Pangan Terjaga.";
const TYPE_INTERVAL_MS = 40;
const CURSOR_HIDE_DELAY_MS = 450;

interface HeadlineToken {
  text: string;
  start: number;
  end: number;
}

const HERO_TOKENS: HeadlineToken[] = (() => {
  const words = HERO_HEADLINE.split(" ");
  const result: HeadlineToken[] = [];
  let cursor = 0;
  for (const word of words) {
    result.push({ text: word, start: cursor, end: cursor + word.length });
    cursor += word.length + 1;
  }
  return result;
})();

function subscribeDesktopLg(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getDesktopLgSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(min-width: 1024px)").matches;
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

function getFalseServerSnapshot() {
  return false;
}

/**
 * HeroParallax — Sticky Full-Bleed Frame Expansion + Typewriter Anti-CLS
 * diadaptasi 100% ke UI, palet, dan konten Hero Beranda Tanaruva.
 * - Wrapper foto latar -top-[10%] h-[120%] + scale >= 1.05 mencegah celah hijau di tepi bingkai.
 * - Judul diketik huruf demi huruf pada tata letak terkunci (CLS = 0) dengan kursor #1E4D16.
 * - Mobile (< 1024px) & prefers-reduced-motion: tampil normal proporsional tanpa sticky 210vh.
 */
export function HeroParallax() {
  const containerRef = React.useRef<HTMLElement>(null);

  const isDesktopLg = React.useSyncExternalStore(
    subscribeDesktopLg,
    getDesktopLgSnapshot,
    getFalseServerSnapshot
  );
  const prefersReduced = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getFalseServerSnapshot
  );

  const [typedCount, setTypedCount] = React.useState<number>(0);
  const [cursorDone, setCursorDone] = React.useState<boolean>(false);

  // Efek ketik huruf demi huruf (40ms/huruf), kursor otomatis hilang setelah selesai
  React.useEffect(() => {
    if (prefersReduced) return;

    let current = 0;
    let hideTimer: number | null = null;

    const intervalId = window.setInterval(() => {
      current += 1;
      setTypedCount(current);

      if (current >= HERO_HEADLINE.length) {
        window.clearInterval(intervalId);
        hideTimer = window.setTimeout(() => {
          setCursorDone(true);
        }, CURSOR_HIDE_DELAY_MS);
      }
    }, TYPE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      if (hideTimer !== null) {
        window.clearTimeout(hideTimer);
      }
    };
  }, [prefersReduced]);

  const shownCount = prefersReduced ? HERO_HEADLINE.length : typedCount;
  const showCursor = !prefersReduced && !cursorDone;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 76px", "end end"],
  });

  const activeExpand = !prefersReduced;
  const activeMouse = isDesktopLg && !prefersReduced;

  // Mouse-follow parallax ringan untuk 3 lapisan daun di desktop (0 re-render per pointer move)
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 60, damping: 20 });
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 60, damping: 20 });

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!activeMouse || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawMouseX.set(Math.max(-1, Math.min(1, nx)));
    rawMouseY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleHeroPointerLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  // 1. Ekspansi bingkai poster -> hampir penuh tepi layar (aktif di HP, tablet, dan desktop)
  const desktopClipPath = useTransform(
    scrollYProgress,
    [0, 0.65],
    [
      "inset(44px 8.5% 44px 8.5% round 32px)",
      "inset(0px 14px 0px 14px round 20px)",
    ]
  );
  const mobileClipPath = useTransform(
    scrollYProgress,
    [0, 0.65],
    [
      "inset(10px 14px 12px 14px round 26px)",
      "inset(0px 4px 0px 4px round 18px)",
    ]
  );
  const frameClipPath = isDesktopLg ? desktopClipPath : mobileClipPath;

  // 2. Foto sawah terasering zoom-out kuat (1.26 -> 1.05) + paralaks aman (-4% -> 4%) di dalam bleed h-[120%]
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.26, 1.05]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);

  // 3. Veil kontras lembut yang menguat saat bingkai mengembang agar teks tetap tajam
  const veilOpacity = useTransform(scrollYProgress, [0, 0.75], [0, 0.75]);

  // 4. Kedalaman judul + CTA saat bingkai mengembang (adaptif mobile & desktop)
  const desktopHeadY = useTransform(scrollYProgress, [0, 0.8], [24, -18]);
  const mobileHeadY = useTransform(scrollYProgress, [0, 0.8], [10, -8]);
  const heroHeadY = isDesktopLg ? desktopHeadY : mobileHeadY;

  const desktopHeadScale = useTransform(scrollYProgress, [0, 0.8], [0.94, 1.03]);
  const mobileHeadScale = useTransform(scrollYProgress, [0, 0.8], [0.97, 1.02]);
  const heroHeadScale = isDesktopLg ? desktopHeadScale : mobileHeadScale;

  // 5. Data-fly kartu sorotan bawah terpisah halus (desktop ±56px/±2deg, mobile ±14px/±1.2deg)
  const desktopLeftX = useTransform(scrollYProgress, [0, 0.75], [0, -56]);
  const mobileLeftX = useTransform(scrollYProgress, [0, 0.75], [0, -14]);
  const leftCardX = isDesktopLg ? desktopLeftX : mobileLeftX;

  const desktopLeftRot = useTransform(scrollYProgress, [0, 0.75], [0, -2]);
  const mobileLeftRot = useTransform(scrollYProgress, [0, 0.75], [0, -1.2]);
  const leftCardRotate = isDesktopLg ? desktopLeftRot : mobileLeftRot;

  const desktopRightX = useTransform(scrollYProgress, [0, 0.75], [0, 56]);
  const mobileRightX = useTransform(scrollYProgress, [0, 0.75], [0, 14]);
  const rightCardX = isDesktopLg ? desktopRightX : mobileRightX;

  const desktopRightRot = useTransform(scrollYProgress, [0, 0.75], [0, 2]);
  const mobileRightRot = useTransform(scrollYProgress, [0, 0.75], [0, 1.2]);
  const rightCardRotate = isDesktopLg ? desktopRightRot : mobileRightRot;

  const desktopCardsY = useTransform(scrollYProgress, [0, 0.75], [0, 20]);
  const mobileCardsY = useTransform(scrollYProgress, [0, 0.75], [0, 10]);
  const cardsFlyY = isDesktopLg ? desktopCardsY : mobileCardsY;

  return (
    <section
      ref={containerRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className={[
        "relative w-full",
        prefersReduced ? "" : "h-[175vh] lg:h-[210vh]",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className={[
          "w-full",
          prefersReduced
            ? "px-3 pt-2 pb-0 sm:px-6"
            : "sticky top-[76px] flex h-[calc(100svh-76px)] min-h-[600px] w-full items-stretch px-0 pt-0 pb-0 lg:h-[calc(100svh-84px)]",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <motion.div
          style={activeExpand ? { clipPath: frameClipPath } : undefined}
          className={[
            "relative mx-auto flex w-full flex-col justify-between overflow-hidden bg-sage",
            prefersReduced
              ? "min-h-[560px] max-w-[1360px] rounded-t-[28px] rounded-b-[20px] sm:min-h-[640px] lg:min-h-[680px]"
              : "h-full min-h-0 max-w-none rounded-none",
          ].join(" ")}
        >
          {/* Latar Foto Terasering Kabupaten Malang: bleed vertikal -top-[10%] h-[120%] agar 0 celah */}
          <motion.div
            style={activeExpand ? { scale: bgScale, y: bgY } : undefined}
            className="pointer-events-none absolute inset-x-0 -top-[10%] h-[120%] will-change-transform"
          >
            <Image
              src="/images/hero-malang-terraces.jpg"
              alt="Hamparan lahan pertanian terasering dataran tinggi Kabupaten Malang"
              fill
              preload
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>

          {/* Gradasi terang lembut terkunci penuh di bingkai (tidak ikut turun bersama paralaks foto) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-canvas-warm/90 via-canvas-warm/45 to-canvas-warm/20"
          />

          {/* Kabut pagi & cahaya matahari hangat halus di belakang judul (#FFFBF5 / #DCEEC9) */}
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 68% 46% at 50% 24%, rgba(255, 251, 245, 0.72) 0%, rgba(220, 238, 201, 0.34) 52%, rgba(255, 251, 245, 0) 82%)",
            }}
            className="pointer-events-none absolute inset-0 z-[2]"
          />

          {/* Veil kontras lembut yang menguat halus saat bingkai mengembang di desktop */}
          <motion.div
            aria-hidden="true"
            style={activeExpand ? { opacity: veilOpacity } : { opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-b from-canvas-warm/45 via-canvas-warm/20 to-canvas-warm/25"
          />

          {/* Peleburan kabut bawah internal di belakang 2 kartu sorotan (z-[12] < z-20) agar batas foto 100% menyatu */}
          <div
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(to top, #FAFBF5 0%, rgba(250, 251, 245, 0.84) 24%, rgba(255, 251, 245, 0.28) 58%, rgba(255, 251, 245, 0) 100%)",
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[12] h-28 sm:h-36 lg:h-44"
          />

          {/* Parallax Daun 3-Lapisan Organik Tanaruva (Background z-10, Midground z-20, Foreground z-30) */}
          <HeroFloatingLeaves
            scrollProgress={scrollYProgress}
            mouseX={smoothMouseX}
            mouseY={smoothMouseY}
            activeParallax={activeExpand}
            prefersReduced={prefersReduced}
          />

          {/* Konten Tengah Atas: Judul Ketik Anti-CLS + Subheadline + Pill CTA */}
          <motion.div
            style={
              activeExpand
                ? { y: heroHeadY, scale: heroHeadScale }
                : undefined
            }
            className="relative z-20 mx-auto flex max-w-3xl flex-col items-center px-6 pt-6 text-center will-change-transform sm:px-8 sm:pt-12 lg:pt-[68px]"
          >
            <span className="mb-2.5 inline-flex items-center rounded-full bg-lime px-3 py-1 text-[11px] font-bold tracking-wide text-ink sm:hidden">
              KABUPATEN MALANG · 33 KECAMATAN
            </span>

            <h1
              aria-label={HERO_HEADLINE}
              className="font-display text-[29px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[52px] sm:leading-[1.05] lg:text-[60px]"
            >
              {prefersReduced ? (
                HERO_HEADLINE
              ) : (
                HERO_TOKENS.map((token, idx) => {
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
                      <span
                        aria-hidden="true"
                        className="inline-block whitespace-nowrap"
                      >
                        <span>{token.text.slice(0, localCount)}</span>
                        {hasCursor ? (
                          <span className="relative inline-block w-0 align-baseline">
                            <motion.span
                              aria-hidden="true"
                              animate={{ opacity: [1, 1, 0, 0] }}
                              transition={{
                                duration: 0.72,
                                repeat: Infinity,
                                ease: "linear",
                                times: [0, 0.48, 0.52, 1],
                              }}
                              className="absolute -bottom-[0.06em] left-[1px] inline-block h-[0.86em] w-[3px] rounded-full bg-forest"
                            />
                          </span>
                        ) : null}
                        <span className="invisible">
                          {token.text.slice(localCount)}
                        </span>
                      </span>
                      {idx < HERO_TOKENS.length - 1 ? " " : ""}
                    </React.Fragment>
                  );
                })
              )}
            </h1>

            <motion.p
              initial={prefersReduced ? false : { y: 20, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 210,
                damping: 18,
                delay: 0.2,
              }}
              className="mt-3.5 max-w-[300px] text-[14.5px] leading-relaxed font-medium text-ink/90 sm:mt-4 sm:max-w-xl sm:text-lg"
            >
              Atur rencana tanam sesuai kuota wilayah dan kebutuhan pasar
              Kabupaten Malang.
            </motion.p>

            {/* Grup CTA Terpusat: stack ramping di HP, pill horizontal rapi di sm+ */}
            <motion.div
              initial={prefersReduced ? false : { y: 20, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 210,
                damping: 18,
                delay: 0.28,
              }}
              className="mt-4 flex w-full max-w-[276px] flex-col items-stretch gap-1.5 rounded-[20px] bg-surface/95 p-1.5 shadow-modal sm:mt-7 sm:inline-flex sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-2 sm:rounded-full sm:p-1.5"
            >
              <Link
                href="/peta-pangan"
                className="group/cta relative isolate inline-flex min-h-11 w-full items-center justify-center overflow-hidden rounded-full bg-ink px-6 text-sm font-semibold text-surface transition-transform duration-200 active:scale-[0.97] sm:w-auto"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 origin-center scale-0 rounded-full bg-forest transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:scale-125 motion-reduce:transition-none"
                />
                <span className="relative z-10">Jelajahi Peta Pangan</span>
              </Link>
              <Link
                href="/daftar"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-surface-soft/85 px-6 text-sm font-semibold text-ink transition-[background-color,transform] duration-200 hover:bg-surface-soft active:scale-[0.98] sm:w-auto sm:bg-transparent"
              >
                Mulai Sekarang
              </Link>
            </motion.div>
          </motion.div>

          {/* Kartu Sorotan Bawah Kiri & Kanan */}
          <div className="relative z-20 mx-auto mt-4 grid w-full grid-cols-1 gap-2.5 px-6 pb-6 sm:mt-12 sm:grid-cols-12 sm:items-end sm:gap-4 sm:px-8 sm:pb-10 lg:mt-6 lg:px-[calc(8.5%+28px)] lg:pb-[78px]">
            <motion.div
              style={
                activeExpand
                  ? { x: leftCardX, y: cardsFlyY, rotate: leftCardRotate }
                  : undefined
              }
              className="will-change-transform sm:col-span-5 lg:col-span-4"
            >
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 18,
                  delay: 0.34,
                }}
                className="rounded-[18px] bg-surface/95 p-3.5 shadow-card transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-modal sm:rounded-[20px] sm:p-5"
              >
                <p className="text-[12.5px] leading-relaxed font-medium text-ink sm:text-sm">
                  &ldquo;Data kuota tanam yang jelas membuat kami tidak lagi
                  menanam sambil menebak harga saat panen tiba.&rdquo;
                </p>
                <span className="mt-2 inline-flex items-center rounded-full bg-aman-bg px-2.5 py-0.5 text-[11px] font-bold text-forest sm:mt-3 sm:px-3 sm:py-1 sm:text-xs">
                  Gapoktan Tani Maju Pujon
                </span>
              </motion.div>
            </motion.div>

            <div className="hidden sm:block sm:col-span-2 lg:col-span-4" />

            <motion.div
              style={
                activeExpand
                  ? { x: rightCardX, y: cardsFlyY, rotate: rightCardRotate }
                  : undefined
              }
              className="will-change-transform sm:col-span-5 lg:col-span-4"
            >
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 18,
                  delay: 0.4,
                }}
                className="rounded-[18px] bg-surface/95 p-3.5 shadow-card transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-modal sm:rounded-[20px] sm:p-5"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-3xl font-extrabold leading-none text-ink tabular-nums sm:text-4xl">
                    33
                  </span>
                  <span className="text-[11px] font-medium text-ink-muted sm:text-xs">
                    Kecamatan di Kabupaten Malang
                  </span>
                </div>
                <p className="mt-1.5 font-display text-sm font-bold leading-snug text-ink sm:mt-2 sm:text-base">
                  Satu Peta Pangan Terpadu untuk Hulu dan Hilir
                </p>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
