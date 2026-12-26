"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

/**
 * HeroCloudSeam — Transisi Kabut & Awan Organik Realistis (Cloud Seam Blend)
 * Menggabungkan filter SVG fractalNoise + displacement organik (desktop) dengan
 * gumpalan radial-gradient asimetris (blur-xl/2xl/3xl), paralaks 3 lapisan,
 * ambient drift super pelan (12–16 detik), dan base fade penyatu ke #FAFBF5.
 */
export function HeroCloudSeam() {
  const seamRef = React.useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: seamRef,
    offset: ["start end", "end start"],
  });

  // 3 kecepatan paralaks scroll (hanya transform x/y agar CLS = 0)
  const backY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const backX = useTransform(scrollYProgress, [0, 1], [0, -20]);

  const midY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const midX = useTransform(scrollYProgress, [0, 1], [0, 26]);

  const frontY = useTransform(scrollYProgress, [0, 1], [8, -14]);

  return (
    <div
      ref={seamRef}
      aria-hidden="true"
      className="pointer-events-none relative z-20 -mt-14 h-[126px] w-full overflow-x-clip select-none sm:-mt-20 sm:h-[176px] lg:-mt-24 lg:h-[212px]"
    >
      {/* 1. Lapisan Belakang — Kabut Tipis Pegunungan (gerak paralaks lambat) */}
      <motion.div
        style={prefersReduced ? undefined : { y: backY, x: backX }}
        className="absolute inset-x-[-8%] -top-8 bottom-0 will-change-transform"
      >
        {/* Semburat kabut kiri-tengah-kanan asimetris (blur-3xl) */}
        <div
          className="absolute bottom-8 left-[4%] h-32 w-[44%] rounded-full opacity-70 blur-3xl sm:h-44"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(233, 239, 230, 0.9) 0%, rgba(220, 238, 201, 0.45) 45%, rgba(255, 251, 245, 0) 76%)",
          }}
        />
        <div
          className="absolute right-[6%] bottom-10 h-32 w-[46%] rounded-full opacity-70 blur-3xl sm:h-48"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(255, 251, 245, 0.92) 0%, rgba(233, 239, 230, 0.5) 48%, rgba(255, 251, 245, 0) 78%)",
          }}
        />
        <div
          className="hidden sm:block absolute bottom-12 left-[30%] h-44 w-[42%] rounded-full opacity-65 blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(220, 238, 201, 0.42) 0%, rgba(255, 251, 245, 0.65) 45%, rgba(255, 251, 245, 0) 78%)",
          }}
        />

        {/* Tekstur kabut organik berbasis SVG feTurbulence + feDisplacementMap (khusus desktop md+) */}
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="hidden h-full w-full opacity-70 md:block"
        >
          <defs>
            <filter
              id="tanaruva-mist-noise"
              x="-10%"
              y="-20%"
              width="120%"
              height="140%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.011 0.024"
                numOctaves="3"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="36"
                xChannelSelector="R"
                yChannelSelector="G"
                result="warped"
              />
              <feGaussianBlur in="warped" stdDeviation="9" />
            </filter>
          </defs>
          <g filter="url(#tanaruva-mist-noise)">
            <ellipse cx="180" cy="172" rx="260" ry="62" fill="#E9EFE6" />
            <ellipse cx="520" cy="158" rx="310" ry="70" fill="#FFFBF5" />
            <ellipse cx="920" cy="166" rx="290" ry="64" fill="#E9EFE6" />
            <ellipse cx="1270" cy="160" rx="270" ry="66" fill="#FFFBF5" />
          </g>
        </svg>
      </motion.div>

      {/* 2. Lapisan Tengah — Gumpalan Awan Organik Asimetris + Ambient Drift Pelan (12–16s) */}
      <motion.div
        style={prefersReduced ? undefined : { y: midY, x: midX }}
        className="absolute inset-x-[-8%] top-0 bottom-0 will-change-transform"
      >
        {/* Gumpalan Kiri (ambient drift 14 detik) */}
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { x: [-14, 18, -14], y: [0, -6, 0] }
          }
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-2 -left-[2%] h-28 w-[52%] rounded-full blur-2xl will-change-transform sm:bottom-4 sm:h-40 sm:w-[40%]"
          style={{
            background:
              "radial-gradient(ellipse at 48% 58%, rgba(255, 251, 245, 0.96) 0%, rgba(250, 251, 245, 0.84) 44%, rgba(233, 239, 230, 0.35) 68%, rgba(255, 251, 245, 0) 84%)",
          }}
        />

        {/* Gumpalan Tengah-Kiri (statis relatif terhadap lapisan tengah) */}
        <div
          className="absolute bottom-4 left-[20%] h-24 w-[48%] rounded-full blur-2xl sm:bottom-6 sm:h-36 sm:w-[34%]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 60%, rgba(255, 251, 245, 0.94) 0%, rgba(250, 251, 245, 0.78) 48%, rgba(255, 251, 245, 0) 80%)",
          }}
        />

        {/* Gumpalan Tengah-Kanan (ambient drift 16 detik berlawanan arah) */}
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { x: [16, -18, 16], y: [0, -8, 0] }
          }
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute right-[14%] bottom-3 h-28 w-[48%] rounded-full blur-2xl will-change-transform sm:bottom-5 sm:h-40 sm:w-[38%]"
          style={{
            background:
              "radial-gradient(ellipse at 52% 55%, rgba(255, 251, 245, 0.96) 0%, rgba(250, 251, 245, 0.82) 46%, rgba(220, 238, 201, 0.25) 68%, rgba(255, 251, 245, 0) 84%)",
          }}
        />

        {/* Gumpalan Tepi Kanan (desktop/tablet) */}
        <div
          className="hidden sm:block absolute -right-[2%] bottom-4 h-38 w-[34%] rounded-full blur-2xl"
          style={{
            background:
              "radial-gradient(ellipse at 55% 60%, rgba(255, 251, 245, 0.95) 0%, rgba(233, 239, 230, 0.45) 54%, rgba(255, 251, 245, 0) 82%)",
          }}
        />

        {/* Lapisan lembut pengisi tengah (blur-xl) agar tidak ada celah antar gumpalan */}
        <div
          className="absolute inset-x-[4%] bottom-1 h-20 rounded-full blur-xl sm:h-28"
          style={{
            background:
              "radial-gradient(ellipse at 50% 70%, rgba(250, 251, 245, 0.96) 0%, rgba(255, 251, 245, 0.85) 52%, rgba(255, 251, 245, 0) 85%)",
          }}
        />
      </motion.div>

      {/* 3. Lapisan Depan — Penyatu Lembut Berparalaks Halus (y: 8px -> -14px) */}
      <motion.div
        style={prefersReduced ? undefined : { y: frontY }}
        className="absolute inset-x-[-6%] bottom-0 h-[76%] will-change-transform"
      >
        <div
          className="absolute -bottom-3 left-[-4%] h-24 w-[44%] rounded-full blur-xl sm:h-32"
          style={{
            background:
              "radial-gradient(ellipse at 50% 68%, #FAFBF5 0%, rgba(255, 251, 245, 0.92) 50%, rgba(255, 251, 245, 0) 82%)",
          }}
        />
        <div
          className="absolute -bottom-4 left-[28%] h-24 w-[48%] rounded-full blur-xl sm:h-34"
          style={{
            background:
              "radial-gradient(ellipse at 50% 68%, #FAFBF5 0%, rgba(255, 251, 245, 0.94) 52%, rgba(255, 251, 245, 0) 82%)",
          }}
        />
        <div
          className="absolute -right-[4%] -bottom-3 h-24 w-[42%] rounded-full blur-xl sm:h-32"
          style={{
            background:
              "radial-gradient(ellipse at 50% 68%, #FAFBF5 0%, rgba(255, 251, 245, 0.92) 50%, rgba(255, 251, 245, 0) 82%)",
          }}
        />
      </motion.div>

      {/* 4. Base Fade Penyatu Solid Paling Bawah — Menghilangkan 100% garis tepi foto ke latar #FAFBF5 */}
      <div
        className="absolute inset-x-0 bottom-0 h-[72%] sm:h-[74%]"
        style={{
          background:
            "linear-gradient(to top, #FAFBF5 0%, #FFFBF5 35%, rgba(255, 251, 245, 0) 100%)",
        }}
      />
    </div>
  );
}
