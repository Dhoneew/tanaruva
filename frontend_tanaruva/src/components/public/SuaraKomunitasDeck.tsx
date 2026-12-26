"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SlidingPill } from "@/components/motion/TanaruvaMotion";

export interface SuaraKomunitasItem {
  readonly kutipan: string;
  readonly nama: string;
  readonly peran: string;
  readonly aksen: string;
}

interface SuaraKomunitasDeckProps {
  items: readonly SuaraKomunitasItem[];
}

function subscribeSmallMobile(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(max-width: 639px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSmallMobileSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 639px)").matches;
}

function getFalseServerSnapshot() {
  return false;
}

/**
 * SuaraKomunitasDeck — Interactive Stacked Card Deck untuk Section 8 Beranda Publik.
 * - Klik kartu belakang: langsung naik ke posisi paling atas (z-40) dengan animasi spring.
 * - Klik kartu paling atas: berpindah ke paling belakang sehingga kartu berikutnya naik.
 * - Deretan pill nama (min-h-11 >= 44px) di bawah tumpukan untuk navigasi langsung & aksesibel.
 */
export function SuaraKomunitasDeck({ items }: SuaraKomunitasDeckProps) {
  const prefersReduced = useReducedMotion();
  const isSmallMobile = React.useSyncExternalStore(
    subscribeSmallMobile,
    getSmallMobileSnapshot,
    getFalseServerSnapshot
  );

  const [order, setOrder] = React.useState<number[]>(() =>
    items.map((_, idx) => idx)
  );

  const activeItemIndex = order[0] ?? 0;

  const handleCardClick = (itemIndex: number) => {
    setOrder((prev) => {
      if (prev[0] === itemIndex) {
        return [...prev.slice(1), prev[0]];
      }
      return [itemIndex, ...prev.filter((id) => id !== itemIndex)];
    });
  };

  const bringToFront = (itemIndex: number) => {
    setOrder((prev) => {
      if (prev[0] === itemIndex) return prev;
      return [itemIndex, ...prev.filter((id) => id !== itemIndex)];
    });
  };

  const stepX = isSmallMobile ? 8 : 24;

  return (
    <div className="mt-8 flex flex-col items-center">
      {/* Area Tumpukan 4 Kartu */}
      <div className="relative h-[304px] w-full max-w-[540px] sm:h-[324px]">
        {items.map((item, itemIndex) => {
          const pos = order.indexOf(itemIndex);
          const safePos = pos < 0 ? itemIndex : pos;
          const isTop = safePos === 0;

          const x = safePos * stepX;
          const y = safePos * 12;
          const rotate = safePos * 2.5;
          const scale = 1 - safePos * 0.04;
          const zIndex = (items.length - safePos) * 10;

          return (
            <motion.button
              key={item.nama}
              type="button"
              onClick={() => handleCardClick(itemIndex)}
              aria-pressed={isTop}
              aria-label={
                isTop
                  ? `Cerita ${item.nama}, ${item.peran}. Klik untuk melihat cerita berikutnya.`
                  : `Angkat cerita ${item.nama} ke paling atas`
              }
              initial={false}
              animate={{
                x,
                y,
                rotate,
                scale,
                opacity: 1,
              }}
              whileHover={
                prefersReduced
                  ? undefined
                  : isTop
                    ? { y: y - 3 }
                    : { y: y - 6, x: x + 4 }
              }
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 24 }
              }
              style={{ zIndex }}
              className={[
                "absolute top-0 left-0 flex min-h-[236px] w-[calc(100%-28px)] flex-col justify-between gap-5 rounded-[22px] p-6 text-left will-change-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:min-h-[248px] sm:w-[calc(100%-76px)] sm:p-7",
                item.aksen,
                isTop ? "shadow-card" : "shadow-card-sm",
              ].join(" ")}
            >
              <div className="flex flex-col gap-3">
                <span className="font-display text-xs font-bold tracking-wider text-forest tabular-nums">
                  {String(itemIndex + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
                <p className="text-base leading-relaxed font-medium text-ink sm:text-[17px]">
                  {item.kutipan}
                </p>
              </div>

              <div className="flex items-end justify-between gap-4 border-t border-divider pt-3.5">
                <div>
                  <p className="font-display text-sm font-bold text-ink sm:text-base">
                    {item.nama}
                  </p>
                  <p className="text-xs text-ink-muted">{item.peran}</p>
                </div>
                {isTop ? (
                  <span className="shrink-0 text-[11px] font-semibold text-forest">
                    Klik untuk lanjut
                  </span>
                ) : null}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Deretan Pill Nama Singkat (min-h-11 >= 44px touch target, ramah keyboard & mobile) */}
      <div
        role="tablist"
        aria-label="Pilih cerita pengguna dan komunitas"
        className="mt-3 flex flex-wrap items-center justify-center gap-2"
      >
        {items.map((item, idx) => {
          const selected = idx === activeItemIndex;
          return (
            <button
              key={item.nama}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => bringToFront(idx)}
              className={[
                "relative inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest",
                selected
                  ? "font-semibold text-surface"
                  : "bg-surface font-medium text-ink-muted shadow-card-sm hover:bg-surface-soft hover:text-ink",
              ].join(" ")}
            >
              {selected ? <SlidingPill layoutId="suara-komunitas-pill" /> : null}
              <span className="relative z-10">{item.nama}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
