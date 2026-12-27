"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";

type LeafDepth = "foreground" | "midground" | "background";
type LeafVariant = "fresh" | "broad" | "slender";

interface AmbientBreezeSpec {
  duration: number;
  delay: number;
  y: [number, number, number, number, number];
  x: [number, number, number, number, number];
  rotate: [number, number, number, number, number];
  rotateY: [number, number, number, number, number];
  scaleX: [number, number, number, number, number];
}

interface LeafSpec {
  id: string;
  depth: LeafDepth;
  variant: LeafVariant;
  posClass: string;
  sizeClass: string;
  baseRotate: number;
  deltaRotate: number;
  showOnMobile: boolean;
  breeze: AmbientBreezeSpec;
}

/**
 * 10 helai daun organik 3 kedalaman (4 helai di mobile < 768px, 10 helai di desktop).
 * Setiap helai memiliki durasi (4.6s–8.4s), delay awal, serta pola ayunan angin 3D unik
 * agar tidak bergerak serentak dan tetap aman di luar area judul, CTA, dan 2 kartu bawah.
 */
const HERO_LEAVES: readonly LeafSpec[] = [
  // Lapisan Depan (Foreground — z-30, blur-[2.5px], scroll y: 0 -> -110px, mouse ±16px)
  {
    id: "fg-top-left",
    depth: "foreground",
    variant: "broad",
    posClass: "top-[2%] -left-2 sm:top-[5%] sm:left-[1%] lg:top-[8%] lg:left-[5.5%]",
    sizeClass: "w-12 sm:w-20 lg:w-28",
    baseRotate: -26,
    deltaRotate: -18,
    showOnMobile: true,
    breeze: {
      duration: 5.4,
      delay: 0,
      y: [0, -14, 6, -10, 0],
      x: [0, 12, -8, 10, 0],
      rotate: [0, 10, -8, 6, 0],
      rotateY: [0, 14, -10, 8, 0],
      scaleX: [1, 0.94, 1.03, 0.96, 1],
    },
  },
  {
    id: "fg-bottom-left",
    depth: "foreground",
    variant: "fresh",
    posClass: "bottom-[4%] left-[0.5%] lg:bottom-[8%] lg:left-[3.5%]",
    sizeClass: "w-24 lg:w-32",
    baseRotate: 32,
    deltaRotate: 16,
    showOnMobile: false,
    breeze: {
      duration: 6.6,
      delay: 1.1,
      y: [0, 11, -13, 7, 0],
      x: [0, -10, 11, -7, 0],
      rotate: [0, -9, 11, -6, 0],
      rotateY: [0, -12, 14, -8, 0],
      scaleX: [1, 1.03, 0.93, 1.02, 1],
    },
  },
  {
    id: "fg-mid-right",
    depth: "foreground",
    variant: "fresh",
    posClass: "top-[41%] -right-2 sm:top-[36%] sm:right-[0.5%] lg:top-[38%] lg:right-[3.5%]",
    sizeClass: "w-12 sm:w-20 lg:w-28",
    baseRotate: 138,
    deltaRotate: 18,
    showOnMobile: true,
    breeze: {
      duration: 4.8,
      delay: 0.45,
      y: [0, -15, 7, -9, 0],
      x: [0, -12, 9, -8, 0],
      rotate: [0, -11, 8, -7, 0],
      rotateY: [0, 16, -12, 9, 0],
      scaleX: [1, 0.94, 1.03, 0.95, 1],
    },
  },

  // Lapisan Tengah (Midground — z-20, tajam blur-0, scroll y: 0 -> -65px, mouse ±8px)
  {
    id: "mg-mid-left",
    depth: "midground",
    variant: "fresh",
    posClass: "top-[44%] left-[4%] lg:left-[9.5%]",
    sizeClass: "w-14 lg:w-[74px]",
    baseRotate: -18,
    deltaRotate: 12,
    showOnMobile: false,
    breeze: {
      duration: 5.8,
      delay: 0.85,
      y: [0, -11, 5, -8, 0],
      x: [0, 9, -7, 8, 0],
      rotate: [0, 9, -7, 5, 0],
      rotateY: [0, -12, 10, -7, 0],
      scaleX: [1, 0.95, 1.03, 0.96, 1],
    },
  },
  {
    id: "mg-top-right",
    depth: "midground",
    variant: "broad",
    posClass: "top-[2%] right-[1%] sm:top-[8%] sm:right-[3%] lg:top-[11%] lg:right-[9.5%]",
    sizeClass: "w-10 sm:w-14 lg:w-[76px]",
    baseRotate: 48,
    deltaRotate: -12,
    showOnMobile: true,
    breeze: {
      duration: 6.2,
      delay: 1.65,
      y: [0, 9, -11, 6, 0],
      x: [0, -9, 7, -6, 0],
      rotate: [0, -8, 10, -5, 0],
      rotateY: [0, 12, -14, 8, 0],
      scaleX: [1, 1.03, 0.94, 1.02, 1],
    },
  },
  {
    id: "mg-upper-left",
    depth: "midground",
    variant: "slender",
    posClass: "top-[24%] left-[8%] lg:left-[14.5%]",
    sizeClass: "w-12 lg:w-[62px]",
    baseRotate: 22,
    deltaRotate: -10,
    showOnMobile: false,
    breeze: {
      duration: 7.1,
      delay: 0.3,
      y: [0, -10, 6, -7, 0],
      x: [0, 8, -6, 7, 0],
      rotate: [0, 8, -9, 6, 0],
      rotateY: [0, 10, -10, 7, 0],
      scaleX: [1, 0.95, 1.02, 0.96, 1],
    },
  },
  {
    id: "mg-lower-right",
    depth: "midground",
    variant: "slender",
    posClass: "bottom-[26%] right-[4%] lg:bottom-[30%] lg:right-[11%]",
    sizeClass: "w-12 sm:w-14 lg:w-[68px]",
    baseRotate: -42,
    deltaRotate: 11,
    showOnMobile: true,
    breeze: {
      duration: 4.6,
      delay: 2.05,
      y: [0, -12, 5, -9, 0],
      x: [0, -10, 8, -6, 0],
      rotate: [0, -10, 7, -6, 0],
      rotateY: [0, -14, 11, -8, 0],
      scaleX: [1, 0.94, 1.03, 0.96, 1],
    },
  },

  // Lapisan Belakang (Background — z-10, opacity-75 blur-[1px], scroll y: 0 -> -30px)
  {
    id: "bg-sky-left",
    depth: "background",
    variant: "slender",
    posClass: "top-[12%] left-[20%]",
    sizeClass: "w-11",
    baseRotate: -34,
    deltaRotate: -6,
    showOnMobile: false,
    breeze: {
      duration: 7.8,
      delay: 0.6,
      y: [0, -7, 4, -5, 0],
      x: [0, 6, -5, 5, 0],
      rotate: [0, 6, -5, 4, 0],
      rotateY: [0, 8, -6, 5, 0],
      scaleX: [1, 0.96, 1.02, 0.97, 1],
    },
  },
  {
    id: "bg-sky-right",
    depth: "background",
    variant: "fresh",
    posClass: "top-[9%] right-[20%]",
    sizeClass: "w-10",
    baseRotate: 28,
    deltaRotate: 6,
    showOnMobile: false,
    breeze: {
      duration: 8.4,
      delay: 1.9,
      y: [0, 6, -7, 4, 0],
      x: [0, -6, 5, -4, 0],
      rotate: [0, -6, 5, -4, 0],
      rotateY: [0, -8, 7, -5, 0],
      scaleX: [1, 1.02, 0.96, 1.01, 1],
    },
  },
  {
    id: "bg-mist-right",
    depth: "background",
    variant: "broad",
    posClass: "top-[26%] right-[17%]",
    sizeClass: "w-11",
    baseRotate: 64,
    deltaRotate: -5,
    showOnMobile: false,
    breeze: {
      duration: 7.4,
      delay: 1.35,
      y: [0, -6, 5, -5, 0],
      x: [0, -5, 6, -4, 0],
      rotate: [0, 5, -6, 4, 0],
      rotateY: [0, 7, -7, 5, 0],
      scaleX: [1, 0.96, 1.02, 0.97, 1],
    },
  },
];

function LeafSvg({ id, variant }: { id: string; variant: LeafVariant }) {
  const gradId = `tanaruva-leaf-${id}`;

  if (variant === "broad") {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="h-auto w-full drop-shadow-[0_10px_18px_rgba(17,18,13,0.16)]"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="16"
            y1="14"
            x2="104"
            y2="106"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#8AC943" />
            <stop offset="52%" stopColor="#4A8F2C" />
            <stop offset="100%" stopColor="#1E4D16" />
          </linearGradient>
        </defs>
        <path
          d="M22 96C18 62 34 26 88 16C98 52 84 94 34 102C28 103 23 100 22 96Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M18 102C38 82 60 54 84 22"
          stroke="#DCEEC9"
          strokeOpacity="0.5"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M44 74C46 60 52 50 62 42M58 60C68 58 76 52 80 44M36 84C36 72 40 64 48 56"
          stroke="#DCEEC9"
          strokeOpacity="0.34"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === "slender") {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="h-auto w-full drop-shadow-[0_8px_14px_rgba(17,18,13,0.14)]"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="18"
            y1="16"
            x2="102"
            y2="104"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#BFD931" />
            <stop offset="48%" stopColor="#78B833" />
            <stop offset="100%" stopColor="#2E6B1E" />
          </linearGradient>
        </defs>
        <path
          d="M18 98C26 56 54 24 102 18C92 64 64 96 22 102C19 102 17 100 18 98Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M15 103C42 78 68 50 96 24"
          stroke="#FFFBF5"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M46 72C48 61 55 52 64 46M64 56C72 54 80 48 85 40"
          stroke="#DCEEC9"
          strokeOpacity="0.32"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full drop-shadow-[0_10px_18px_rgba(17,18,13,0.16)]"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="14"
          y1="18"
          x2="106"
          y2="104"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#78B833" />
          <stop offset="55%" stopColor="#4A8F2C" />
          <stop offset="100%" stopColor="#2E6B1E" />
        </linearGradient>
      </defs>
      <path
        d="M20 98C16 68 40 24 96 16C98 62 72 98 28 102C23 102 20 100 20 98Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M16 104C38 82 64 52 92 20"
        stroke="#DCEEC9"
        strokeOpacity="0.52"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M42 76C42 64 48 53 58 46M56 62C66 60 76 54 82 44M36 86C44 86 52 82 58 76"
        stroke="#DCEEC9"
        strokeOpacity="0.34"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FloatingLeafItem({
  spec,
  scrollProgress,
  mouseX,
  mouseY,
  activeParallax,
  reducedMotion,
}: {
  spec: LeafSpec;
  scrollProgress: MotionValue<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  activeParallax: boolean;
  reducedMotion: boolean;
}) {
  const scrollTravelY =
    spec.depth === "foreground"
      ? -110
      : spec.depth === "midground"
        ? -65
        : -30;

  const mouseStrength =
    spec.depth === "foreground" ? 16 : spec.depth === "midground" ? 8 : 3;

  const scrollY = useTransform(scrollProgress, [0, 1], [0, scrollTravelY]);
  const scrollRotate = useTransform(
    scrollProgress,
    [0, 1],
    [spec.baseRotate, spec.baseRotate + spec.deltaRotate]
  );

  // Berlawanan arah kursor agar terasa efek paralaks kamera 3D
  const parallaxX = useTransform(
    mouseX,
    [-1, 1],
    [mouseStrength, -mouseStrength]
  );
  const parallaxY = useTransform(
    mouseY,
    [-1, 1],
    [mouseStrength * 0.7, -mouseStrength * 0.7]
  );

  const depthClass =
    spec.depth === "foreground"
      ? "z-30 blur-[2.5px]"
      : spec.depth === "midground"
        ? "z-20 blur-0"
        : "z-10 opacity-75 blur-[1px]";

  const { breeze } = spec;

  return (
    /* Layer 1: Posisi & paralaks scroll */
    <motion.div
      aria-hidden="true"
      style={
        activeParallax
          ? { y: scrollY, rotate: scrollRotate }
          : { rotate: spec.baseRotate }
      }
      className={[
        "pointer-events-none absolute select-none will-change-transform",
        spec.posClass,
        spec.sizeClass,
        depthClass,
        spec.showOnMobile ? "block" : "hidden md:block",
      ].join(" ")}
    >
      {/* Layer 2: Paralaks kursor desktop */}
      <motion.div
        style={
          activeParallax
            ? { x: parallaxX, y: parallaxY, perspective: 420 }
            : { perspective: 420 }
        }
        className="will-change-transform"
      >
        {/* Layer 3: Ambient breeze (melayang, berayun & melintir 3D terus-menerus) */}
        {!reducedMotion ? (
          <motion.div
            animate={{
              y: breeze.y,
              x: breeze.x,
              rotate: breeze.rotate,
              rotateY: breeze.rotateY,
              scaleX: breeze.scaleX,
            }}
            transition={{
              duration: breeze.duration,
              delay: breeze.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="will-change-transform"
          >
            <LeafSvg id={spec.id} variant={spec.variant} />
          </motion.div>
        ) : (
          <LeafSvg id={spec.id} variant={spec.variant} />
        )}
      </motion.div>
    </motion.div>
  );
}

/**
 * HeroFloatingLeaves — 3 lapisan paralaks daun organik Tanaruva (Foreground, Midground, Background)
 * dengan mouse-follow parallax 3D di desktop serta animasi ambient breeze 3D terus-menerus
 * di seluruh 10 helai daun (4 helai di mobile) pada layer transform terpisah.
 */
export function HeroFloatingLeaves({
  scrollProgress,
  mouseX,
  mouseY,
  activeParallax,
  prefersReduced,
}: {
  scrollProgress: MotionValue<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  activeParallax: boolean;
  prefersReduced: boolean;
}) {
  const hookReduced = useReducedMotion() ?? false;
  const reducedMotion = prefersReduced || hookReduced;

  return (
    <>
      {HERO_LEAVES.map((spec) => (
        <FloatingLeafItem
          key={spec.id}
          spec={spec}
          scrollProgress={scrollProgress}
          mouseX={mouseX}
          mouseY={mouseY}
          activeParallax={activeParallax}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}
