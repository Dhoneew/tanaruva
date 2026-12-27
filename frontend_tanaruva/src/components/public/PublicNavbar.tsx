"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { SlidingPill } from "@/components/motion/TanaruvaMotion";
import { PUBLIC_EASE_OUT } from "@/components/motion/PublicMotion";
import { buttonVariants } from "@/components/ui";

const NAV_EASE = [0.22, 1, 0.36, 1] as const;

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Peta Pangan", href: "/peta-pangan" },
  { label: "Pustaka Tani", href: "/pustaka-tani" },
] as const;

export function PublicNavbar() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  const [openedPath, setOpenedPath] = React.useState<string | null>(null);
  const mobileOpen = openedPath === pathname;

  const [isScrolling, setIsScrolling] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);

  // Indikator progres baca melingkar pada tombol logo bulat saat scroll
  const { scrollYProgress } = useScroll();
  const smoothReadProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  // Deteksi sedang scroll vs berhenti scroll (debounce 500ms, ambang scrollY > 80px)
  React.useEffect(() => {
    if (prefersReduced) return;

    let timerId: number | null = null;

    const handleScroll = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }

      if (window.scrollY <= 80) {
        setIsScrolling(false);
        return;
      }

      setIsScrolling(true);
      timerId = window.setTimeout(() => {
        setIsScrolling(false);
        timerId = null;
      }, 500);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [prefersReduced]);

  const isCollapsed =
    isScrolling && !isHovered && !isFocused && !mobileOpen && !prefersReduced;

  const isHome = pathname === "/";

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleExpand = () => {
    setIsScrolling(false);
  };

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      setOpenedPath(null);
      setIsScrolling(false);
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }
  };

  return (
    <header
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setIsHovered(false);
      }}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      className={[
        "sticky top-0 z-40 h-[76px] w-full",
        isCollapsed ? "pointer-events-none" : "pointer-events-auto",
      ].join(" ")}
    >
      {/* Lapisan 1: Navbar Penuh FigCraft (melipat halus ke tengah saat scroll) */}
      <motion.div
        initial={false}
        animate={
          isCollapsed
            ? { opacity: 0, scaleX: 0.36, scaleY: 0.78 }
            : { opacity: 1, scaleX: 1, scaleY: 1 }
        }
        transition={{ duration: 0.42, ease: NAV_EASE }}
        className={[
          "h-[76px] w-full origin-center backdrop-blur-xs will-change-transform",
          isHome ? "bg-canvas-warm/95" : "bg-canvas/95",
          isCollapsed ? "pointer-events-none" : "pointer-events-auto",
        ].join(" ")}
      >
        <div className="mx-auto flex h-full w-full max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-8">
          {/* Logo Tunas Tanaruva + Teks "tanaruva" */}
          <motion.div
            initial={false}
            animate={
              isCollapsed
                ? { opacity: 0, scale: 0.85, x: 24 }
                : { opacity: 1, scale: 1, x: 0 }
            }
            transition={{ duration: 0.36, ease: NAV_EASE }}
            className="shrink-0 will-change-transform"
          >
            <Link
              href="/"
              onClick={handleHomeClick}
              tabIndex={isCollapsed ? -1 : 0}
              className="flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
              aria-label="Beranda Tanaruva"
            >
              <Image
                src="/images/tanaruva-logo.png"
                alt="Logo Tanaruva"
                width={34}
                height={32}
                sizes="34px"
                className="h-8 w-auto object-contain"
              />
              <span className="font-display text-[22px] font-extrabold tracking-tight text-ink sm:text-2xl">
                tanaruva
              </span>
            </Link>
          </motion.div>

          {/* Navigasi Pill Tengah (Desktop) */}
          <motion.nav
            aria-label="Navigasi utama"
            initial={false}
            animate={
              isCollapsed
                ? { opacity: 0, scale: 0.85 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.34, ease: NAV_EASE }}
            className="hidden items-center gap-1 rounded-full bg-surface p-1.5 shadow-card-sm will-change-transform md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={item.href === "/" ? handleHomeClick : undefined}
                  tabIndex={isCollapsed ? -1 : 0}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "relative inline-flex min-h-9 items-center justify-center rounded-full px-5 text-sm transition-colors",
                    active
                      ? "font-semibold text-surface"
                      : "font-medium text-ink-muted hover:bg-surface-soft hover:text-ink",
                  ].join(" ")}
                >
                  {active ? <SlidingPill layoutId="public-navbar-pill" /> : null}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </motion.nav>

          {/* Aksi Kanan (Desktop): Masuk (outline) + Daftar (solid #11120D) */}
          <motion.div
            initial={false}
            animate={
              isCollapsed
                ? { opacity: 0, scale: 0.85, x: -24 }
                : { opacity: 1, scale: 1, x: 0 }
            }
            transition={{ duration: 0.36, ease: NAV_EASE }}
            className="hidden items-center gap-2.5 will-change-transform md:flex"
          >
            <Link
              href="/masuk"
              tabIndex={isCollapsed ? -1 : 0}
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              tabIndex={isCollapsed ? -1 : 0}
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              Daftar
            </Link>
          </motion.div>

          {/* Aksi Kanan (Mobile): Masuk + Menu 44px outline, tidak terpotong */}
          <motion.div
            initial={false}
            animate={
              isCollapsed
                ? { opacity: 0, scale: 0.85, x: -16 }
                : { opacity: 1, scale: 1, x: 0 }
            }
            transition={{ duration: 0.34, ease: NAV_EASE }}
            className="flex shrink-0 items-center gap-2 will-change-transform md:hidden"
          >
            <Link
              href="/masuk"
              tabIndex={isCollapsed ? -1 : 0}
              className="inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-ink bg-transparent px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft"
            >
              Masuk
            </Link>
            <button
              type="button"
              tabIndex={isCollapsed ? -1 : 0}
              aria-expanded={mobileOpen}
              aria-controls="tanaruva-mobile-menu"
              onClick={() =>
                setOpenedPath((prev) => (prev === pathname ? null : pathname))
              }
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-[1.5px] border-ink bg-transparent px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft cursor-pointer"
            >
              {mobileOpen ? "Tutup" : "Menu"}
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* Lapisan 2: Lingkaran Logo Pill + Circular SVG Progress Stroke di Tengah Atas */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.button
          type="button"
          tabIndex={isCollapsed ? 0 : -1}
          aria-hidden={!isCollapsed}
          aria-label="Buka navigasi lengkap Tanaruva"
          onClick={handleExpand}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") {
              setIsHovered(true);
              setIsScrolling(false);
            }
          }}
          initial={false}
          animate={
            isCollapsed
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0, scale: 0.6, y: -4 }
          }
          transition={{ duration: 0.42, ease: NAV_EASE }}
          className={[
            "relative flex h-14 w-14 items-center justify-center rounded-full bg-surface shadow-card will-change-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest",
            isCollapsed ? "pointer-events-auto" : "pointer-events-none",
          ].join(" ")}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 56 56"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          >
            <defs>
              <linearGradient
                id="tanaruva-nav-progress"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#1E4D16" />
                <stop offset="100%" stopColor="#BFD931" />
              </linearGradient>
            </defs>
            <circle
              cx="28"
              cy="28"
              r="26"
              fill="none"
              stroke="#1E4D16"
              strokeOpacity="0.14"
              strokeWidth="2.5"
            />
            <motion.circle
              cx="28"
              cy="28"
              r="26"
              fill="none"
              stroke="url(#tanaruva-nav-progress)"
              strokeWidth="3"
              strokeLinecap="round"
              style={{
                pathLength: prefersReduced
                  ? scrollYProgress
                  : smoothReadProgress,
              }}
            />
          </svg>
          <Image
            src="/images/tanaruva-logo.png"
            alt=""
            width={30}
            height={28}
            sizes="30px"
            className="relative z-10 h-7 w-auto object-contain"
          />
        </motion.button>
      </div>

      {/* Menu Mobile Mengambang (absolute agar CLS = 0) */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            id="tanaruva-mobile-menu"
            aria-label="Navigasi mobile"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: PUBLIC_EASE_OUT }}
            className="pointer-events-auto absolute top-[76px] right-4 left-4 rounded-[24px] bg-surface p-5 shadow-modal md:hidden"
          >
            <ul className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={item.href === "/" ? handleHomeClick : undefined}
                      aria-current={active ? "page" : undefined}
                      className={[
                        "flex min-h-11 items-center rounded-[14px] px-4 text-base transition-colors",
                        active
                          ? "bg-ink font-semibold text-surface"
                          : "font-medium text-ink hover:bg-surface-soft",
                      ].join(" ")}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex flex-col gap-2.5 border-t border-divider pt-4">
              <Link
                href="/daftar"
                className={buttonVariants({
                  variant: "primary",
                  size: "md",
                  fullWidth: true,
                })}
              >
                Daftar Sekarang
              </Link>
              <Link
                href="/masuk"
                className={buttonVariants({
                  variant: "secondary",
                  size: "md",
                  fullWidth: true,
                })}
              >
                Masuk ke Akun
              </Link>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
