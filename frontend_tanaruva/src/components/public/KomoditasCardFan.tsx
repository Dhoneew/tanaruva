"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface KomoditasFanItem {
  readonly nama: string;
  readonly keterangan: string;
  readonly capBg: string;
  readonly titleColor: string;
  readonly subColor: string;
  readonly gambar: string;
  readonly href: string;
}

interface KomoditasCardFanProps {
  items: readonly KomoditasFanItem[];
  initialIndex?: number;
  autoplayMs?: number;
}

function subscribeCompact(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getCompactSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 767px)").matches;
}

function getCompactServerSnapshot() {
  return false;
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

function getReducedMotionServerSnapshot() {
  return false;
}

function shortestDelta(index: number, pos: number, count: number): number {
  let d = (((index - pos) % count) + count) % count;
  if (d > count / 2) d -= count;
  return d;
}

function normalizeIndex(val: number, count: number): number {
  return ((Math.round(val) % count) + count) % count;
}

function computeFanMetrics(delta: number, compact: boolean) {
  const abs = Math.abs(delta);
  const spread = compact ? 84 - abs * 9 : 162 - abs * 10;
  const x = delta * spread;
  const y = compact ? abs * abs * 8 + abs * 6 : abs * abs * 10 + abs * 8;
  const rotateZ = delta * (compact ? 6.5 : 7.5);
  const scale = Math.max(0.8, 1 - abs * (compact ? 0.09 : 0.085));
  const zIndex = Math.round(50 - abs * 10);
  const blurPx = abs < 0.12 ? 0 : Math.min(1.5, (abs - 0.12) * 0.72);
  const grayRatio = abs < 0.12 ? 0 : Math.min(0.22, (abs - 0.12) * 0.11);
  const opacity = abs < 0.15 ? 1 : Math.max(0.88, 1 - (abs - 0.15) * 0.06);
  return { x, y, rotateZ, scale, zIndex, blurPx, grayRatio, opacity };
}

/**
 * KomoditasCardFan — Adaptasi fisika spring & fanned deck ala CardFan
 * 100% menyatu dengan Design System & kartu komoditas FigCraft Tanaruva.
 */
export function KomoditasCardFan({
  items,
  initialIndex = 2,
  autoplayMs = 3500,
}: KomoditasCardFanProps) {
  const router = useRouter();
  const count = items.length;
  const safeInitial = normalizeIndex(initialIndex, count);

  const isCompact = React.useSyncExternalStore(
    subscribeCompact,
    getCompactSnapshot,
    getCompactServerSnapshot
  );
  const prefersReduced = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const [activeIndex, setActiveIndex] = React.useState<number>(safeInitial);
  const [isDraggingUI, setIsDraggingUI] = React.useState<boolean>(false);

  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const sheenRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  // State fisika spring (mutated in rAF untuk 60fps tanpa re-render React per frame)
  const posRef = React.useRef<number>(safeInitial);
  const velRef = React.useRef<number>(0);
  const targetRef = React.useRef<number>(safeInitial);

  // State interaksi pointer & autoplay
  const dragRef = React.useRef({
    active: false,
    lockedHorizontal: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    startPos: safeInitial,
    moved: false,
    velocityCardsPerSec: 0,
    clickedCardIndex: -1,
  });
  const tiltRef = React.useRef({
    targetX: 0,
    targetY: 0,
    currX: 0,
    currY: 0,
    sheenX: 50,
    sheenY: 35,
    sheenTargetOpacity: 0,
    sheenCurrOpacity: 0,
  });

  const isHoveredRef = React.useRef(false);
  const isFocusedRef = React.useRef(false);
  const isInViewRef = React.useRef(false);
  const compactRef = React.useRef(isCompact);
  const reducedRef = React.useRef(prefersReduced);

  const applyCardStyles = React.useCallback(() => {
    const pos = posRef.current;
    const compact = compactRef.current;
    const tilt = tiltRef.current;
    const reduced = reducedRef.current;
    const dragging = dragRef.current.active;

    for (let i = 0; i < count; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      const delta = shortestDelta(i, pos, count);
      const abs = Math.abs(delta);
      const { x, y, rotateZ, scale, zIndex, blurPx, grayRatio, opacity } =
        computeFanMetrics(delta, compact);

      const isFront = abs < 0.25;
      const rx = isFront && !reduced && !dragging ? tilt.currX : 0;
      const ry = isFront && !reduced && !dragging ? tilt.currY : 0;

      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateZ(${rotateZ.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.zIndex = String(zIndex);
      el.style.opacity = opacity.toFixed(3);
      el.style.filter =
        blurPx > 0.05 || grayRatio > 0.01
          ? `blur(${blurPx.toFixed(2)}px) grayscale(${(grayRatio * 100).toFixed(0)}%)`
          : "none";

      // Bayangan kedalaman lembut memakai warna tinta #11120D (tanpa hitam murni)
      if (isFront) {
        el.style.boxShadow =
          "0 22px 44px -10px rgba(17, 18, 13, 0.22), 0 8px 18px -4px rgba(17, 18, 13, 0.1)";
      } else {
        el.style.boxShadow = "0 12px 26px -6px rgba(17, 18, 13, 0.13)";
      }

      const sheenEl = sheenRefs.current[i];
      if (sheenEl) {
        if (isFront && !reduced && !dragging && tilt.sheenCurrOpacity > 0.005) {
          sheenEl.style.opacity = tilt.sheenCurrOpacity.toFixed(3);
          sheenEl.style.background = `radial-gradient(280px circle at ${tilt.sheenX.toFixed(1)}% ${tilt.sheenY.toFixed(1)}%, rgba(255, 251, 245, 0.34), rgba(255, 251, 245, 0) 68%)`;
        } else {
          sheenEl.style.opacity = "0";
        }
      }
    }
  }, [count]);

  React.useEffect(() => {
    compactRef.current = isCompact;
    applyCardStyles();
  }, [isCompact, applyCardStyles]);

  React.useEffect(() => {
    reducedRef.current = prefersReduced;
    applyCardStyles();
  }, [prefersReduced, applyCardStyles]);

  const goToRelative = React.useCallback(
    (step: number) => {
      targetRef.current = Math.round(targetRef.current) + step;
      if (reducedRef.current) {
        posRef.current = targetRef.current;
        velRef.current = 0;
        applyCardStyles();
      }
      setActiveIndex(normalizeIndex(targetRef.current, count));
    },
    [applyCardStyles, count]
  );

  const goToIndex = React.useCallback(
    (index: number) => {
      const delta = shortestDelta(index, posRef.current, count);
      targetRef.current = posRef.current + delta;
      // Kunci ke nilai integer terdekat yang cocok dengan index tujuan
      targetRef.current = Math.round(targetRef.current);
      if (reducedRef.current) {
        posRef.current = targetRef.current;
        velRef.current = 0;
        applyCardStyles();
      }
      setActiveIndex(normalizeIndex(index, count));
    },
    [applyCardStyles, count]
  );

  // IntersectionObserver untuk menghentikan autoplay saat berada di luar layar
  React.useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        isInViewRef.current = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.25 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Loop animasi spring 60fps via requestAnimationFrame
  React.useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!dragRef.current.active) {
        if (reducedRef.current) {
          posRef.current = targetRef.current;
          velRef.current = 0;
        } else {
          const displacement = targetRef.current - posRef.current;
          const stiffness = 195;
          const damping = 22;
          const accel = displacement * stiffness - velRef.current * damping;
          velRef.current += accel * dt;
          posRef.current += velRef.current * dt;

          if (Math.abs(displacement) < 0.0008 && Math.abs(velRef.current) < 0.0008) {
            posRef.current = targetRef.current;
            velRef.current = 0;
          }
        }
      }

      // Lerp halus 3D tilt & sheen kursor
      const tilt = tiltRef.current;
      const lerpFactor = Math.min(1, dt * 12);
      tilt.currX += (tilt.targetX - tilt.currX) * lerpFactor;
      tilt.currY += (tilt.targetY - tilt.currY) * lerpFactor;
      tilt.sheenCurrOpacity +=
        (tilt.sheenTargetOpacity - tilt.sheenCurrOpacity) * lerpFactor;

      applyCardStyles();
      rafId = window.requestAnimationFrame(tick);
    };

    applyCardStyles();
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [applyCardStyles]);

  // Autoplay halus 3,5 detik (berhenti otomatis saat hover, drag, fokus, luar layar, atau reduced-motion)
  React.useEffect(() => {
    if (prefersReduced || autoplayMs <= 0) return;

    const timer = window.setInterval(() => {
      if (
        document.hidden ||
        !isInViewRef.current ||
        isHoveredRef.current ||
        isFocusedRef.current ||
        dragRef.current.active
      ) {
        return;
      }
      goToRelative(1);
    }, autoplayMs);

    return () => window.clearInterval(timer);
  }, [autoplayMs, goToRelative, prefersReduced]);

  // Style awal deterministik & stabil (referensi tidak berubah saat re-render agar tidak bentrok dengan loop rAF)
  const initialCardStyles = React.useMemo<React.CSSProperties[]>(() => {
    return items.map((_, idx) => {
      const initDelta = shortestDelta(idx, safeInitial, count);
      const init = computeFanMetrics(initDelta, false);
      return {
        transform: `translate3d(${init.x.toFixed(2)}px, ${init.y.toFixed(2)}px, 0) rotateZ(${init.rotateZ.toFixed(2)}deg) scale(${init.scale.toFixed(4)})`,
        zIndex: init.zIndex,
        opacity: init.opacity,
        filter:
          init.blurPx > 0.05 || init.grayRatio > 0.01
            ? `blur(${init.blurPx.toFixed(2)}px) grayscale(${(init.grayRatio * 100).toFixed(0)}%)`
            : "none",
        boxShadow:
          initDelta === 0
            ? "0 22px 44px -10px rgba(17, 18, 13, 0.22), 0 8px 18px -4px rgba(17, 18, 13, 0.1)"
            : "0 12px 26px -6px rgba(17, 18, 13, 0.13)",
      };
    });
  }, [count, items, safeInitial]);

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    cardIndex: number
  ) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (cardIndex >= 0) {
      e.stopPropagation();
    }
    const stage = stageRef.current;
    if (stage && e.pointerType === "mouse") {
      stage.setPointerCapture(e.pointerId);
    }

    dragRef.current = {
      active: true,
      lockedHorizontal: e.pointerType === "mouse",
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: e.timeStamp,
      startPos: posRef.current,
      moved: false,
      velocityCardsPerSec: 0,
      clickedCardIndex: cardIndex,
    };
    velRef.current = 0;
    tiltRef.current.targetX = 0;
    tiltRef.current.targetY = 0;
    tiltRef.current.sheenTargetOpacity = 0;
    if (e.pointerType === "mouse") {
      setIsDraggingUI(true);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;

    if (drag.active && e.pointerId === drag.pointerId) {
      const dxTotal = e.clientX - drag.startX;
      const dyTotal = e.clientY - drag.startY;

      if (!drag.lockedHorizontal) {
        if (Math.abs(dyTotal) > 8 && Math.abs(dyTotal) > Math.abs(dxTotal)) {
          // Biarkan gulir vertikal alami pada layar sentuh
          drag.active = false;
          setIsDraggingUI(false);
          return;
        }
        if (Math.abs(dxTotal) > 6) {
          drag.lockedHorizontal = true;
          setIsDraggingUI(true);
          const stage = stageRef.current;
          if (stage) {
            try {
              stage.setPointerCapture(e.pointerId);
            } catch {
              // Abaikan jika pointer sudah dilepas
            }
          }
        } else {
          return;
        }
      }

      if (Math.abs(dxTotal) > 7) {
        drag.moved = true;
      }

      const stepPx = compactRef.current ? 120 : 185;
      const now = e.timeStamp;
      const dt = Math.max((now - drag.lastTime) / 1000, 0.004);
      const dxStep = e.clientX - drag.lastX;
      const instantVel = -(dxStep / stepPx) / dt;

      drag.velocityCardsPerSec =
        drag.velocityCardsPerSec * 0.6 + instantVel * 0.4;
      drag.lastX = e.clientX;
      drag.lastTime = now;

      posRef.current = drag.startPos - dxTotal / stepPx;
      setActiveIndex(normalizeIndex(posRef.current, count));
      return;
    }

    // 3D tilt + sheen mengikuti kursor di kartu aktif depan (hanya pointer mouse/pen)
    if (e.pointerType !== "mouse" || reducedRef.current) return;
    const frontIdx = normalizeIndex(targetRef.current, count);
    const frontEl = cardRefs.current[frontIdx];
    if (!frontEl) return;

    const rect = frontEl.getBoundingClientRect();
    const insideX = e.clientX >= rect.left && e.clientX <= rect.right;
    const insideY = e.clientY >= rect.top && e.clientY <= rect.bottom;

    if (insideX && insideY) {
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      tiltRef.current.targetX = -ny * 10;
      tiltRef.current.targetY = nx * 12;
      tiltRef.current.sheenX = (nx + 0.5) * 100;
      tiltRef.current.sheenY = (ny + 0.5) * 100;
      tiltRef.current.sheenTargetOpacity = 1;
    } else {
      tiltRef.current.targetX = 0;
      tiltRef.current.targetY = 0;
      tiltRef.current.sheenTargetOpacity = 0;
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || e.pointerId !== drag.pointerId) return;

    const stage = stageRef.current;
    if (stage && stage.hasPointerCapture(e.pointerId)) {
      stage.releasePointerCapture(e.pointerId);
    }

    drag.active = false;
    setIsDraggingUI(false);

    if (!drag.moved && drag.clickedCardIndex >= 0) {
      const clickedIdx = drag.clickedCardIndex;
      const delta = shortestDelta(clickedIdx, posRef.current, count);

      if (Math.abs(delta) < 0.32) {
        // Kartu tengah yang sudah aktif: buka halaman Peta Pangan komoditas tersebut
        router.push(items[clickedIdx].href);
      } else {
        // Kartu samping: bawa halus ke posisi depan tengah
        goToIndex(clickedIdx);
      }
      return;
    }

    // Momentum swipe: proyeksi posisi berdasarkan kecepatan geser
    const clampedVel = Math.max(-7, Math.min(7, drag.velocityCardsPerSec));
    const projected = posRef.current + clampedVel * 0.16;
    targetRef.current = Math.round(projected);
    velRef.current = clampedVel * 0.65;
    setActiveIndex(normalizeIndex(targetRef.current, count));
  };

  const handleStagePointerLeave = () => {
    isHoveredRef.current = false;
    tiltRef.current.targetX = 0;
    tiltRef.current.targetY = 0;
    tiltRef.current.sheenTargetOpacity = 0;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToRelative(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToRelative(1);
    } else if (e.key === "Enter" || e.key === " ") {
      // Hanya tangani jika fokus di stage utama, bukan di tombol dot/panah
      if (e.target === e.currentTarget) {
        e.preventDefault();
        router.push(items[activeIndex].href);
      }
    }
  };

  const activeItem = items[activeIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Sorotan 5 komoditas Kabupaten Malang"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onFocus={() => {
        isFocusedRef.current = true;
      }}
      onBlur={() => {
        isFocusedRef.current = false;
      }}
      className="mt-6 flex flex-col items-center outline-none focus-visible:rounded-[28px] focus-visible:ring-2 focus-visible:ring-forest/60"
    >
      {/* Stage Fanned Deck — transparan menyatu latar Beranda, tinggi proporsional */}
      <div
        ref={stageRef}
        onPointerDown={(e) => handlePointerDown(e, -1)}
        onPointerEnter={() => {
          isHoveredRef.current = true;
        }}
        onPointerMove={handleStagePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={handleStagePointerLeave}
        style={{ perspective: "1000px" }}
        className={[
          "relative flex h-[368px] w-full items-start justify-center overflow-x-clip pt-3 select-none touch-pan-y md:h-[416px] md:pt-4",
          isDraggingUI ? "cursor-grabbing" : "cursor-grab",
        ].join(" ")}
      >
        {items.map((item, idx) => {
          const isFront = idx === activeIndex;

          return (
            <div
              key={item.nama}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              role="button"
              aria-label={
                isFront
                  ? `Buka peta komoditas ${item.nama}: ${item.keterangan}`
                  : `Tampilkan komoditas ${item.nama} di tengah`
              }
              aria-pressed={isFront}
              onPointerDown={(e) => handlePointerDown(e, idx)}
              style={initialCardStyles[idx]}
              className={[
                "absolute top-3 flex h-[316px] w-[232px] flex-col justify-end overflow-hidden rounded-[22px] bg-surface-soft will-change-transform md:top-4 md:h-[352px] md:w-[268px]",
                isDraggingUI ? "cursor-grabbing" : "cursor-pointer",
              ].join(" ")}
            >
              <Image
                src={item.gambar}
                alt={`Komoditas ${item.nama} Kabupaten Malang`}
                fill
                draggable={false}
                sizes="(max-width: 767px) 232px, 268px"
                className="pointer-events-none object-cover"
              />

              {/* Lapisan kilau (sheen) halus mengikuti kursor pada kartu tengah */}
              <div
                ref={(el) => {
                  sheenRefs.current[idx] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 rounded-[22px] opacity-0 transition-opacity duration-150"
              />

              {/* Bar Caption Bawah 100% sesuai FigCraft Tanaruva */}
              <div
                className={[
                  "relative z-10 flex min-h-[79px] flex-col justify-center gap-1 px-4 pt-[14px] pb-4",
                  item.capBg,
                ].join(" ")}
              >
                <h3
                  className={[
                    "font-display text-[20px] font-bold leading-[1.35]",
                    item.titleColor,
                  ].join(" ")}
                >
                  {item.nama}
                </h3>
                <p
                  className={[
                    "text-[12px] font-semibold leading-snug",
                    item.subColor,
                  ].join(" ")}
                >
                  {item.keterangan}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Kontainer Pill Indikator Titik (#FFFBF5) + Tombol Geser Aksesibel (>= 44px) */}
      <div className="mt-2 flex flex-col items-center gap-2.5">
        <div className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-1 shadow-card-sm">
          <button
            type="button"
            onClick={() => goToRelative(-1)}
            aria-label="Komoditas sebelumnya"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-soft hover:text-ink cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            role="tablist"
            aria-label="Pilih komoditas sorotan"
            className="flex items-center gap-0.5 px-1"
          >
            {items.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.nama}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Tampilkan ${item.nama}`}
                  onClick={() => goToIndex(idx)}
                  className="inline-flex min-h-11 min-w-7 items-center justify-center rounded-full px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-forest"
                >
                  <span
                    className={[
                      "block h-2.5 rounded-full transition-all duration-300",
                      selected
                        ? "w-6 bg-ink"
                        : "w-2.5 bg-ink-muted/35 hover:bg-ink-muted/65",
                    ].join(" ")}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goToRelative(1)}
            aria-label="Komoditas berikutnya"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-soft hover:text-ink cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p
          aria-live="polite"
          className="text-center text-xs font-medium text-ink-muted"
        >
          Geser kartu atau klik{" "}
          <span className="font-semibold text-ink">{activeItem.nama}</span>{" "}
          untuk melihat detail di Peta Pangan
        </p>
      </div>
    </div>
  );
}
