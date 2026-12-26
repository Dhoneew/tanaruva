"use client";

import * as React from "react";
import {
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

/**
 * Kosakata kurva gerak Corbel untuk seluruh animasi Tanaruva.
 * Seluruh primitif hanya menganimasikan properti GPU-composited
 * (transform, opacity, clip-path, SVG pathLength) demi CLS <= 0,1 & INP <= 200 ms.
 */
export const EXPO = [0.16, 1, 0.3, 1] as const;
export const IN_OUT = [0.65, 0, 0.35, 1] as const;
export const BACK = [0.22, 1, 0.36, 1] as const;

/**
 * Pembungkus global aksesibilitas gerak di RootLayout (Server Component tetap utuh).
 */
export function TanaruvaMotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * RiseTitle — judul muncul per kata dari balik mask overflow-hidden (y: 110% -> 0).
 */
export function RiseTitle({
  text,
  as = "h1",
  className = "",
  delay = 0.02,
  stagger = 0.045,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const words = text.split(" ");
  const Tag = as;

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom"
        >
          <motion.span
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{
              duration: 0.56,
              delay: delay + idx * stagger,
              ease: EXPO,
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
 * Land — animasi masuk kartu berurutan mengikuti arah baca
 * (opacity: 0, y: 20, scale: 0.985 -> 1; stagger delay: 0.05 + index * 0.06).
 */
export function Land({
  children,
  index = 0,
  baseDelay = 0.05,
  inView = false,
  className = "",
}: {
  children: React.ReactNode;
  index?: number;
  baseDelay?: number;
  inView?: boolean;
  className?: string;
}) {
  const transition = {
    duration: 0.54,
    delay: baseDelay + index * 0.06,
    ease: EXPO,
  };

  if (inView) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * KpiLift — varian kartu KPI dengan masuk berurutan Land + hover lift halus (-3px).
 */
export function KpiLift({
  children,
  index = 0,
  baseDelay = 0.05,
  inView = false,
  className = "",
}: {
  children: React.ReactNode;
  index?: number;
  baseDelay?: number;
  inView?: boolean;
  className?: string;
}) {
  const transition = {
    duration: 0.52,
    delay: baseDelay + index * 0.06,
    ease: EXPO,
  };

  if (inView) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: "some" }}
        whileHover={{ y: -3, transition: { duration: 0.22, ease: BACK } }}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -3, transition: { duration: 0.22, ease: BACK } }}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * CountUp — hitung angka naik menggunakan MotionValue tanpa re-render React per frame,
 * selalu memakai tabular-nums & pemformatan angka Indonesia (id-ID).
 */
export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 0.85,
  delay = 0.1,
  inView = false,
  className = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  delay?: number;
  inView?: boolean;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();
  const shouldRun = inView ? isInView : true;

  const motionVal = useMotionValue(prefersReduced ? value : 0);
  const formatted = useTransform(motionVal, (latest) => {
    const safe = Number.isFinite(latest) ? latest : 0;
    const body = safe.toLocaleString("id-ID", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${prefix}${body}${suffix}`;
  });

  React.useEffect(() => {
    if (!shouldRun) return;
    if (prefersReduced) {
      motionVal.set(value);
      return;
    }
    const controls = animate(motionVal, value, {
      duration,
      delay,
      ease: EXPO,
    });
    return () => controls.stop();
  }, [value, duration, delay, shouldRun, prefersReduced, motionVal]);

  return (
    <motion.span
      ref={ref}
      className={["tabular-nums", className].filter(Boolean).join(" ")}
    >
      {formatted}
    </motion.span>
  );
}

/**
 * StaggerRow — animasi masuk baris list 3-kolom & baris tabel (stagger 0.035s).
 */
export function StaggerRow({
  children,
  index = 0,
  baseDelay = 0.12,
  as = "div",
  className = "",
}: {
  children: React.ReactNode;
  index?: number;
  baseDelay?: number;
  as?: "div" | "li" | "tr";
  className?: string;
}) {
  const transition = {
    duration: 0.42,
    delay: baseDelay + index * 0.035,
    ease: EXPO,
  };

  if (as === "tr") {
    return (
      <motion.tr
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={transition}
        className={className}
      >
        {children}
      </motion.tr>
    );
  }

  if (as === "li") {
    return (
      <motion.li
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={transition}
        className={className}
      >
        {children}
      </motion.li>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * AnimatedBar — pengisian progress bar horizontal (scaleX) atau bar grafik vertikal (scaleY).
 * 100% GPU-composited (transform saja, tanpa animasi width/height).
 */
export function AnimatedBar({
  percent,
  orientation = "horizontal",
  delay = 0.14,
  duration = 0.72,
  inView = false,
  className = "",
}: {
  percent: number;
  orientation?: "horizontal" | "vertical";
  delay?: number;
  duration?: number;
  inView?: boolean;
  className?: string;
}) {
  const barWrapRef = React.useRef<HTMLDivElement | null>(null);
  const barInView = useInView(barWrapRef, { once: true, amount: "some" });
  const clamped = Math.max(0, Math.min(100, percent));

  if (orientation === "vertical") {
    return (
      <motion.div
        style={{ height: `${clamped}%` }}
        initial={{ scaleY: 0, opacity: 0.45 }}
        animate={{ scaleY: 1, opacity: 1 }}
        transition={{ duration, delay, ease: EXPO }}
        className={["origin-bottom will-change-transform", className]
          .filter(Boolean)
          .join(" ")}
      />
    );
  }

  const targetScale = clamped / 100;

  if (inView) {
    return (
      <div ref={barWrapRef} className="h-full w-full">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={barInView ? { scaleX: targetScale } : { scaleX: 0 }}
          transition={{ duration, delay, ease: EXPO }}
          className={["h-full w-full origin-left will-change-transform", className]
            .filter(Boolean)
            .join(" ")}
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ scaleX: 0 }}
      animate={{ scaleX: targetScale }}
      transition={{ duration, delay, ease: EXPO }}
      className={["h-full w-full origin-left will-change-transform", className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

/**
 * AnimatedPath — animasi gambar stroke SVG menggunakan pathLength (0 -> target).
 */
export function AnimatedPath({
  d,
  stroke,
  strokeWidth = 12,
  strokeLinecap = "round",
  fill = "none",
  targetLength = 1,
  delay = 0.15,
  duration = 0.9,
  className,
}: {
  d: string;
  stroke: string;
  strokeWidth?: number | string;
  strokeLinecap?: "round" | "butt" | "square";
  fill?: string;
  targetLength?: number;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(1, targetLength));

  return (
    <motion.path
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      initial={{ pathLength: 0, opacity: 0.25 }}
      animate={{ pathLength: clamped, opacity: 1 }}
      transition={{ duration, delay, ease: EXPO }}
      className={className}
    />
  );
}

/**
 * SlidingPill — pil aktif bergeser mulus berbasis layoutId dengan kurva EXPO.
 * Letakkan di dalam tombol tab `relative` yang aktif agar latar #11120D meluncur mulus.
 */
export function SlidingPill({
  layoutId,
  className = "bg-ink",
}: {
  layoutId: string;
  className?: string;
}) {
  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden="true"
      transition={{ duration: 0.36, ease: EXPO }}
      className={["absolute inset-0 rounded-full", className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
