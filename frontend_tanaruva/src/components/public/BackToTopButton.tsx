"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SHOW_AFTER_PX = 600;

function subscribeScroll(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

function getScrolledPastSnapshot() {
  if (typeof window === "undefined") return false;
  return window.scrollY > SHOW_AFTER_PX;
}

function getFalseServerSnapshot() {
  return false;
}

/**
 * BackToTopButton — Tombol melayang "Kembali ke atas" di layout publik.
 * Muncul mulus saat scrollY > 600px, touch target 48x48px (>= 44px),
 * dan menghormati useReducedMotion() dengan CLS = 0.
 */
export function BackToTopButton() {
  const prefersReduced = useReducedMotion() ?? false;
  const visible = React.useSyncExternalStore(
    subscribeScroll,
    getScrolledPastSnapshot,
    getFalseServerSnapshot
  );

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {visible ? (
        <motion.button
          key="tanaruva-back-to-top"
          type="button"
          onClick={handleScrollTop}
          aria-label="Kembali ke atas"
          title="Kembali ke atas"
          initial={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 0, y: 16, scale: 0.9 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: 16, scale: 0.9 }
          }
          transition={
            prefersReduced
              ? { duration: 0.1 }
              : { duration: 0.28, ease: EASE_OUT }
          }
          className="group fixed right-6 bottom-6 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-lime/30 bg-ink text-surface shadow-card transition-[background-color,transform,box-shadow] duration-300 ease-out hover:bg-forest hover:shadow-modal active:scale-95 will-change-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <ArrowUp
            className="h-5 w-5 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
