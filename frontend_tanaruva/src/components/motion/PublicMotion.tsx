"use client";

import * as React from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

/**
 * Kurva gerak editorial untuk halaman publik Tanaruva:
 * - PUBLIC_EASE:     cubic-bezier(0.7, 0, 0.2, 1)    — tirai foto, akordeon, rotasi ikon
 * - PUBLIC_EASE_OUT: cubic-bezier(0.2, 0.75, 0.15, 1) — reveal teks, kartu, zoom-out foto
 * - PUBLIC_BACK:     cubic-bezier(0.34, 1.56, 0.64, 1) — pantulan huruf wordmark footer
 *
 * Aturan anti-hilang & anti-terpotong:
 * - Hanya properti GPU (transform, opacity, clip-path).
 * - Semua useScroll selesai SEBELUM elemen melewati tengah layar.
 * - Semua whileInView/useInView memakai amount: "some" pada pembungkus tanpa transform.
 */
export const PUBLIC_EASE = [0.7, 0, 0.2, 1] as const;
export const PUBLIC_EASE_OUT = [0.2, 0.75, 0.15, 1] as const;
export const PUBLIC_BACK = [0.34, 1.56, 0.64, 1] as const;

const ARCH_DELAYS_5 = [0.24, 0.12, 0, 0.12, 0.24] as const;

function subscribeLgQuery(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getLgSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(min-width: 1024px)").matches;
}

function getLgServerSnapshot() {
  return false;
}

function useIsDesktopLg(): boolean {
  return React.useSyncExternalStore(
    subscribeLgQuery,
    getLgSnapshot,
    getLgServerSnapshot
  );
}

/**
 * 1. Sticky Stacked Folders (Section 3: Ekosistem 3 Peran)
 * Berjalan mulus di SEMUA ukuran layar (mobile, tablet, dan desktop):
 * - Mobile (< 1024px): sticky bertingkat rapat (top: calc(82px + index * 26px)) agar tab folder
 *   tetap terlihat jelas di bawah navbar sambil kartu sebelumnya mengecil halus (1 -> 0.94) & meredup.
 * - Desktop (>= 1024px): sticky bertingkat lega (top: calc(84px + index * 46px), scale 1 -> 0.95).
 */
export function StickyFolderItem({
  children,
  index,
  isLast,
  className = "",
}: {
  children: React.ReactNode;
  index: number;
  isLast: boolean;
  className?: string;
}) {
  const ref = React.useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();
  const isDesktop = useIsDesktopLg();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const activeSink = !prefersReduced && !isLast;
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, isDesktop ? 0.95 : 0.94]
  );
  const dimOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    [0, isDesktop ? 0.22 : 0.18]
  );

  const stickyTop = isDesktop
    ? `calc(84px + ${index * 46}px)`
    : `calc(82px + ${index * 28}px)`;

  return (
    <article
      ref={ref}
      style={
        prefersReduced ? undefined : { top: stickyTop, zIndex: index + 1 }
      }
      className={[
        "relative flex flex-col",
        prefersReduced ? "" : "sticky",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{
          duration: 0.52,
          delay: Math.min(index, 2) * 0.06,
          ease: PUBLIC_EASE_OUT,
        }}
        style={activeSink ? { scale } : undefined}
        className="relative origin-top will-change-transform"
      >
        {children}
        {activeSink ? (
          <motion.div
            aria-hidden="true"
            style={{ opacity: dimOpacity }}
            className="pointer-events-none absolute top-[34px] right-0 bottom-0 left-0 rounded-tr-[22px] rounded-b-[22px] bg-ink sm:top-[44px] sm:rounded-tr-[28px] sm:rounded-b-[28px]"
          />
        ) : null}
      </motion.div>
    </article>
  );
}

/**
 * 2. Arched Plates Curtain Reveal (Section 4: 5 Kartu Komoditas)
 * Melapisi area FOTO saja (di bawah z-10 bar caption) dengan tirai warna senada
 * yang menyusut ke bawah (scaleY: 1 -> 0, origin-bottom) sambil foto zoom-out (1.18 -> 1).
 * Delay simetris dari tengah ke tepi [0.24, 0.12, 0, 0.12, 0.24], trigger amount: "some".
 */
export function ArchedPlateReveal({
  children,
  washClass,
  index,
  total = 5,
}: {
  children: React.ReactNode;
  washClass: string;
  index: number;
  total?: number;
}) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const isInView = useInView(wrapRef, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();

  const delay =
    total === 5 && index >= 0 && index < 5
      ? ARCH_DELAYS_5[index]
      : Math.abs(index - (total - 1) / 2) * 0.12;

  if (prefersReduced) {
    return <div className="absolute inset-0 overflow-hidden">{children}</div>;
  }

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
      <motion.div
        initial={{ scale: 1.18 }}
        animate={isInView ? { scale: 1 } : { scale: 1.18 }}
        transition={{
          duration: 0.9,
          delay,
          ease: PUBLIC_EASE_OUT,
        }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
      <motion.span
        aria-hidden="true"
        initial={{ scaleY: 1 }}
        animate={isInView ? { scaleY: 0 } : { scaleY: 1 }}
        transition={{
          duration: 0.82,
          delay,
          ease: PUBLIC_EASE,
        }}
        className={[
          "pointer-events-none absolute inset-x-0 top-0 bottom-[78px] z-[5] origin-bottom will-change-transform",
          washClass,
        ].join(" ")}
      />
    </div>
  );
}

/**
 * 3. Scroll Image Mask Open (Section 2 Foto Petani & Section 5 Galeri 6 Foto)
 * Membuka clip-path inset(8% 5% 8% 5%) -> inset(0%) + zoom-out scale 1.16 -> 1.
 * Tuntas di center 68% sehingga foto 100% utuh sebelum mencapai tengah layar.
 * Pembungkus luar menjaga shadow-card tidak ikut terpotong.
 */
export function ScrollMaskFrame({
  children,
  overlay,
  radiusPx = 22,
  className = "",
}: {
  children: React.ReactNode;
  overlay?: React.ReactNode;
  radiusPx?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 95%", "center 68%"],
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    [
      `inset(8% 5% 8% 5% round ${radiusPx}px)`,
      `inset(0% 0% 0% 0% round ${radiusPx}px)`,
    ]
  );
  const innerScale = useTransform(scrollYProgress, [0, 1], [1.16, 1]);

  if (prefersReduced) {
    return (
      <div className={className}>
        {children}
        {overlay}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={{ clipPath }}
        className="absolute inset-0 overflow-hidden"
      >
        <motion.div
          style={{ scale: innerScale }}
          className="relative h-full w-full will-change-transform"
        >
          {children}
        </motion.div>
      </motion.div>
      {overlay}
    </div>
  );
}

function InkWord({
  word,
  isLast,
  progress,
  start,
  end,
}: {
  word: string;
  isLast: boolean;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const opacity = useTransform(progress, [start, end], [0.26, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {word}
      {isLast ? "" : " "}
    </motion.span>
  );
}

/**
 * 4. Ink Read Text (Section 2 Paragraf Utama)
 * Tiap kata menyala bertahap dari opacity 0.26 -> 1 (tetap terbaca sejak awal)
 * mengikuti scroll ["start 88%", "end 58%"].
 */
export function InkReadText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = React.useRef<HTMLParagraphElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 88%", "end 58%"],
  });

  const words = text.split(" ");

  if (prefersReduced) {
    return <p className={className}>{text}</p>;
  }

  return (
    <p ref={ref} className={className}>
      {words.map((word, idx) => {
        const start = (idx / words.length) * 0.78;
        const end = Math.min(1, start + 0.22);
        return (
          <InkWord
            key={`${word}-${idx}`}
            word={word}
            isLast={idx === words.length - 1}
            progress={scrollYProgress}
            start={start}
            end={end}
          />
        );
      })}
    </p>
  );
}

/**
 * 5. Panel Hijau Mengembang (Section Masalah & Solusi)
 * Efek mengembang halus scale 0.94 -> 1 + clip-path inset(3% 3% 3% 3% round 32px) -> inset(0% round 24px).
 * Tuntas di start 45%, tanpa pernah mengosongkan isi panel.
 */
export function DarkPanelReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 95%", "start 45%"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(3% 3% 3% 3% round 32px)", "inset(0% 0% 0% 0% round 24px)"]
  );

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className="w-full">
      <motion.div
        style={{ scale, clipPath }}
        className={["origin-center will-change-transform", className]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 6. Fan Deck Cards (Section Suara Komunitas)
 * Desktop >= 1024px: kartu mulai agak mengumpul ke tengah & miring (x: ±44px, rotate: ±3.5deg, y: 28px)
 * lalu mekar rata ke 0 mengikuti useScroll ["start 95%", "start 50%"] dengan opacity: 1 penuh.
 * Mobile: tampil lurus tanpa geser.
 */
export function FanDeckCard({
  children,
  index,
  total = 4,
  className = "",
}: {
  children: React.ReactNode;
  index: number;
  total?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const isDesktop = useIsDesktopLg();
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 95%", "start 50%"],
  });

  const mid = (total - 1) / 2;
  const norm = mid > 0 ? (mid - index) / mid : 0;
  const startX = norm * 44;
  const startRotate = norm * -3.5;

  const x = useTransform(scrollYProgress, [0, 1], [startX, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const rotate = useTransform(scrollYProgress, [0, 1], [startRotate, 0]);

  const activeFan = isDesktop && !prefersReduced;

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={activeFan ? { x, y, rotate } : undefined}
        className="h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Judul muncul per kata dari balik mask overflow-hidden.
 * Observer dipasang pada elemen heading luar (tanpa transform) dengan amount: "some".
 */
export function SplitHeading({
  text,
  as = "h2",
  className = "",
  stagger = 0.035,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  stagger?: number;
}) {
  const ref = React.useRef<HTMLHeadingElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();
  const words = text.split(" ");
  const Tag = as;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom"
        >
          <motion.span
            initial={{ y: "100%", opacity: 0 }}
            animate={
              isInView ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }
            }
            transition={{
              duration: 0.58,
              delay: idx * stagger,
              ease: PUBLIC_EASE_OUT,
            }}
            className="inline-block will-change-transform"
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Kartu muncul lembut dari bawah (y: 16 -> 0) dengan viewport amount: "some".
 */
export function RevealStaggerItem({
  children,
  index = 0,
  className = "",
}: {
  children: React.ReactNode;
  index?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.5,
        delay: Math.min(index, 5) * 0.06,
        ease: PUBLIC_EASE_OUT,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Garis pemisah FAQ tergambar dari kiri ke kanan (scaleX 0 -> 1).
 * Observer pada pembungkus lebar penuh dengan amount: "some".
 */
export function DrawRuleLine({
  index = 0,
  className = "",
}: {
  index?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();

  return (
    <span ref={ref} aria-hidden="true" className="block h-px w-full">
      <motion.span
        initial={prefersReduced ? false : { scaleX: 0 }}
        animate={prefersReduced || isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{
          duration: 0.55,
          delay: Math.min(index, 5) * 0.06,
          ease: PUBLIC_EASE_OUT,
        }}
        className={["block h-px w-full origin-left bg-divider", className]
          .filter(Boolean)
          .join(" ")}
      />
    </span>
  );
}

/**
 * Huruf wordmark raksasa di footer memantul naik berurutan (kurva [0.34, 1.56, 0.64, 1]).
 */
export function WordmarkReveal({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = React.useRef<HTMLParagraphElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();
  const chars = Array.from(text);

  if (prefersReduced) {
    return (
      <p aria-hidden="true" className={className}>
        {text}
      </p>
    );
  }

  return (
    <p ref={ref} aria-hidden="true" className={className}>
      {chars.map((ch, idx) => (
        <motion.span
          key={`${ch}-${idx}`}
          initial={{ y: "100%", opacity: 0 }}
          animate={
            isInView ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }
          }
          transition={{
            duration: 0.65,
            delay: idx * 0.045,
            ease: PUBLIC_BACK,
          }}
          className="inline-block will-change-transform"
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </p>
  );
}
