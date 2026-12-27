"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AnimatedBar,
  AnimatedPath,
  BACK,
  CountUp,
  EXPO,
} from "@/components/motion/TanaruvaMotion";

/**
 * Kartu Gauge Hijau Tua (#1E4D16) — selaras FigCraft Dasbor Petani & Pemantau
 * (Skor Kesiapan Tanam 86 +6 / Indeks Ketahanan Pangan 82 +3 / Skor Serapan 88 +4)
 */
export function ScoreGaugeCard({
  title,
  score,
  delta,
  caption,
  headline,
  description,
  ctaLabel,
  ctaHref,
}: {
  title: string;
  score: number;
  delta: string;
  caption: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  const gradId = React.useId();
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 84;
  const angleRad = Math.PI * (1 - clamped / 100);
  const knobX = 110 + radius * Math.cos(angleRad);
  const knobY = 104 - radius * Math.sin(angleRad);

  return (
    <section className="flex h-full flex-col justify-between gap-4 rounded-[24px] bg-forest p-6 text-ink-on-dark shadow-card">
      <h2 className="font-display text-lg font-bold text-ink-on-dark">
        {title}
      </h2>

      <div className="relative mx-auto flex w-full max-w-[240px] flex-col items-center">
        <svg
          viewBox="0 0 220 128"
          className="h-auto w-full"
          role="img"
          aria-label={`${title}: ${score} dari 100`}
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#BFD931" />
              <stop offset="60%" stopColor="#FFD62F" />
              <stop offset="100%" stopColor="#FFFBF5" />
            </linearGradient>
          </defs>
          <path
            d="M 26 104 A 84 84 0 0 1 194 104"
            fill="none"
            stroke="#2E5F24"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <AnimatedPath
            d="M 26 104 A 84 84 0 0 1 194 104"
            stroke={`url(#${gradId})`}
            strokeWidth="12"
            strokeLinecap="round"
            targetLength={clamped / 100}
            delay={0.18}
            duration={0.95}
          />
          <motion.circle
            cx={knobX}
            cy={knobY}
            r="6.5"
            fill="#1E4D16"
            stroke="#FFD62F"
            strokeWidth="3.5"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.42, delay: 0.72, ease: BACK }}
          />
        </svg>

        <div className="-mt-12 flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <span className="font-display text-4xl font-extrabold leading-none text-ink-on-dark tabular-nums">
              <CountUp value={score} decimals={0} delay={0.16} duration={0.9} />
            </span>
            <span className="rounded-full bg-lime px-2.5 py-0.5 text-xs font-bold text-ink tabular-nums">
              {delta}
            </span>
          </div>
          <span className="mt-1.5 text-xs text-ink-on-dark-muted">
            {caption}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 pt-2">
        <p className="text-sm font-bold text-ink-on-dark">{headline}</p>
        <p className="text-xs leading-relaxed text-ink-on-dark-muted">
          {description}
        </p>
        <Link
          href={ctaHref}
          className="mt-2 inline-flex min-h-9 w-fit items-center gap-1.5 text-xs font-bold text-lime transition-opacity hover:opacity-85"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

interface MonthlyBarDatum {
  month: string;
  pct: number;
  isHighlight?: boolean;
  isForecast?: boolean;
  valueLabel?: string;
  deltaLabel?: string;
}

function parseMetricTemplate(raw: string): {
  num: number;
  decimals: number;
  unit: string;
} | null {
  const match = raw.trim().match(/^([\d.,]+)(.*)$/);
  if (!match) return null;
  const numPart = match[1];
  const unit = match[2] ?? "";
  const commaIdx = numPart.lastIndexOf(",");
  const decimals = commaIdx >= 0 ? numPart.length - commaIdx - 1 : 0;
  const normalized = numPart.replace(/\./g, "").replace(",", ".");
  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  return { num, decimals, unit };
}

/**
 * Grafik Batang Bulanan bergaya Corbel/FigCraft (#FFFBF5 borderless)
 * - Zona headroom terpisah di atas batang sehingga tooltip solid #11120D tidak pernah menimpa batang.
 * - Mendukung hover/klik/fokus seluruh bulan (Jan–Des) dengan clamping horizontal + leader line.
 */
export function MonthlyBarChartCard({
  title,
  subtitle,
  averageLabel,
  highlightMonth,
  highlightMetricLabel,
  highlightValue,
  highlightDeltaLabel,
  highlightDelta,
  bars,
}: {
  title: string;
  subtitle: string;
  averageLabel: string;
  highlightMonth: string;
  highlightMetricLabel: string;
  highlightValue: string;
  highlightDeltaLabel: string;
  highlightDelta: string;
  bars: MonthlyBarDatum[];
}) {
  const prefersReduced = useReducedMotion() ?? false;
  const plotRef = React.useRef<HTMLDivElement | null>(null);
  const [plotWidth, setPlotWidth] = React.useState<number>(560);

  const hasData = React.useMemo(
    () => bars.some((b) => b.pct > 6),
    [bars]
  );

  const defaultIdx = React.useMemo(() => {
    const found = bars.findIndex((b) => b.isHighlight);
    return found >= 0 ? found : Math.max(0, bars.length - 1);
  }, [bars]);

  const [lockedIdx, setLockedIdx] = React.useState<number>(defaultIdx);
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const activeIdx = hoveredIdx ?? lockedIdx;
  const activeBar = bars[activeIdx] ?? bars[defaultIdx] ?? bars[0];

  React.useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) {
        setPlotWidth(el.clientWidth);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const yearMatch = highlightMonth.match(/\b(20\d{2})\b/);
  const yearSuffix = yearMatch ? yearMatch[1] : "2026";
  const baseBar = bars[defaultIdx] ?? bars[0];
  const parsedMetric = React.useMemo(
    () => parseMetricTemplate(highlightValue),
    [highlightValue]
  );

  const avgPct = React.useMemo(() => {
    if (bars.length === 0) return 55;
    const sum = bars.reduce((acc, b) => acc + b.pct, 0);
    return Math.round(sum / bars.length);
  }, [bars]);

  const activeMonthTitle =
    activeIdx === defaultIdx
      ? highlightMonth
      : activeBar?.isForecast
        ? `${activeBar.month} ${yearSuffix} · Proyeksi`
        : `${activeBar?.month ?? ""} ${yearSuffix}`;

  const activeValueText = React.useMemo(() => {
    if (!activeBar) return highlightValue;
    if (activeIdx === defaultIdx) return highlightValue;
    if (activeBar.valueLabel) return activeBar.valueLabel;
    if (!parsedMetric || !baseBar || baseBar.pct <= 0) return highlightValue;
    const scaled = (parsedMetric.num * activeBar.pct) / baseBar.pct;
    return `${scaled.toLocaleString("id-ID", {
      minimumFractionDigits: parsedMetric.decimals,
      maximumFractionDigits: parsedMetric.decimals,
    })}${parsedMetric.unit}`;
  }, [activeBar, activeIdx, baseBar, defaultIdx, highlightValue, parsedMetric]);

  const activeDeltaText = React.useMemo(() => {
    if (!activeBar) return highlightDelta;
    if (activeIdx === defaultIdx) return highlightDelta;
    if (activeBar.deltaLabel) return activeBar.deltaLabel;
    const diffPct = ((activeBar.pct - avgPct) / Math.max(1, avgPct)) * 100;
    const rounded = Math.round(diffPct * 10) / 10;
    const sign = rounded >= 0 ? "+" : "";
    return `${sign}${rounded.toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}%`;
  }, [activeBar, activeIdx, avgPct, defaultIdx, highlightDelta]);

  // Geometri aman anti-overlap:
  // Band A (headroom tooltip): 96px di atas Band B (area batang: 168px)
  const TOOLTIP_WIDTH = Math.min(220, Math.max(184, plotWidth - 8));
  const HEADROOM_H = 96;
  const BAR_AREA_H = 168;

  const barCount = Math.max(1, bars.length);
  const barCenterX = ((activeIdx + 0.5) / barCount) * plotWidth;
  const clampedTooltipX = Math.max(
    0,
    Math.min(Math.max(0, plotWidth - TOOLTIP_WIDTH), barCenterX - TOOLTIP_WIDTH / 2)
  );

  // Panjang garis penunjuk (leader line) dari tepi bawah tooltip (74px, tepat di belakang z-20) sampai 4px di atas puncak batang aktif
  const LEADER_START_Y = 74;
  const activePct = Math.max(0, Math.min(100, activeBar?.pct ?? 0));
  const peakTopInsideBars = ((100 - activePct) / 100) * BAR_AREA_H;
  const leaderHeight = Math.max(
    12,
    HEADROOM_H - LEADER_START_Y + peakTopInsideBars - 4
  );

  const springTransition = prefersReduced
    ? { duration: 0 }
    : { duration: 0.32, ease: EXPO };

  return (
    <section className="flex h-full flex-col justify-between gap-4 rounded-[24px] bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
          <span className="text-xs font-medium text-ink-muted tabular-nums">
            {subtitle}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-surface-soft px-2.5 py-1 text-[11px] font-semibold text-ink-muted tabular-nums">
            {averageLabel}
          </span>
          <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-bold text-ink tabular-nums">
            {yearSuffix}
          </span>
        </div>
      </div>

      <div
        ref={plotRef}
        onMouseLeave={() => setHoveredIdx(null)}
        className="relative w-full"
      >
        {/* Band A: Ruang atas khusus tooltip mengambang (0% menimpa batang tertinggi) */}
        <div
          style={{ height: `${HEADROOM_H}px` }}
          className="relative flex w-full items-center justify-center"
        >
          {hasData ? (
            <>
              {/* Tooltip Solid #11120D yang terkunci di dalam batas lebar kartu */}
              <motion.div
                initial={
                  prefersReduced ? false : { opacity: 0, y: 6, scale: 0.97 }
                }
                animate={{ opacity: 1, y: 0, scale: 1, x: clampedTooltipX }}
                transition={springTransition}
                style={{ width: `${TOOLTIP_WIDTH}px` }}
                className="pointer-events-none absolute top-0 left-0 z-10 flex flex-col gap-1.5 rounded-[14px] bg-ink px-3.5 py-2.5 text-[11px] leading-snug text-surface shadow-tooltip will-change-transform"
              >
                <p className="font-bold text-lime">{activeMonthTitle}</p>
                <div className="flex items-center justify-between gap-3 tabular-nums">
                  <span className="text-sage">{highlightMetricLabel}</span>
                  <span className="font-bold text-surface">
                    {activeValueText}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 tabular-nums">
                  <span className="text-sage">{highlightDeltaLabel}</span>
                  <span className="font-bold text-lime">{activeDeltaText}</span>
                </div>
              </motion.div>

              {/* Garis penunjuk tipis (leader line) dari bawah tooltip ke puncak batang aktif */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{ x: barCenterX, height: leaderHeight }}
                transition={springTransition}
                style={{ top: `${LEADER_START_Y}px` }}
                className="pointer-events-none absolute left-0 z-[5] flex -translate-x-1/2 flex-col items-center will-change-transform"
              >
                <span className="w-[1.5px] flex-1 bg-ink/45" />
                <span className="h-2 w-2 shrink-0 rounded-full bg-ink ring-2 ring-surface" />
              </motion.div>
            </>
          ) : (
            <div className="rounded-[14px] bg-surface-soft px-4 py-2.5 text-center text-xs font-medium text-ink-muted">
              Belum ada volume bulanan tercatat. Grafik akan terisi otomatis
              setelah transaksi berjalan.
            </div>
          )}
        </div>

        {/* Band B: Area Deretan Batang Jan–Des (gap-0 + px per slot agar pusat batang presisi 0px dengan leader line) */}
        <div
          style={{ height: `${BAR_AREA_H + 8}px` }}
          className="relative flex items-end border-b border-divider pb-2"
        >
          {/* Garis referensi rata-rata putus-putus lembut */}
          <div
            aria-hidden="true"
            style={{ bottom: `${(avgPct / 100) * BAR_AREA_H + 8}px` }}
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-forest/25"
          />

          {bars.map((bar, idx) => {
            const isSelected = idx === activeIdx;
            const isActiveHighlight =
              isSelected || (bar.isHighlight && activeIdx === defaultIdx);
            return (
              <button
                key={bar.month}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${bar.month} ${yearSuffix}: ${bar.pct}%`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                onClick={() => setLockedIdx(idx)}
                className="group relative flex h-full flex-1 flex-col items-center justify-end rounded-t-full px-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:px-1.5"
              >
                <AnimatedBar
                  orientation="vertical"
                  percent={bar.pct}
                  delay={0.14 + idx * 0.035}
                  duration={0.68}
                  className={[
                    "w-full max-w-[30px] rounded-full transition-[opacity,filter,box-shadow,background-color,border-color] duration-200",
                    bar.isForecast && isSelected
                      ? "border-2 border-dashed border-forest bg-lime/40 shadow-btn"
                      : isActiveHighlight
                        ? "bg-gradient-to-t from-forest via-leaf to-lime shadow-btn"
                        : bar.isForecast
                          ? "border-2 border-dashed border-leaf/60 bg-surface-sage/60 group-hover:border-forest"
                          : "bg-sage group-hover:bg-leaf/65",
                  ].join(" ")}
                />
              </button>
            );
          })}
        </div>

        {/* Label Bulan Jan–Des */}
        <div className="mt-2 flex items-center justify-between gap-1">
          {bars.map((bar, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={bar.month}
                type="button"
                onClick={() => setLockedIdx(idx)}
                onMouseEnter={() => setHoveredIdx(idx)}
                className={[
                  "flex-1 cursor-pointer text-center text-[11px] tabular-nums transition-colors",
                  isSelected
                    ? "font-bold text-ink"
                    : "text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                {bar.month}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function buildArcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cy + r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cy + r * Math.sin(rad(endDeg));
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/**
 * Kartu Komposisi Donut 3-Segmen (Komposisi Komoditas / Status 33 Kecamatan)
 */
export function CompositionDonutCard({
  title,
  headline,
  subtitle,
  centerValue,
  centerLabel,
  segments,
}: {
  title: string;
  headline: string;
  subtitle: string;
  centerValue: string;
  centerLabel: string;
  segments: { label: string; value: string; pct: number; color: string }[];
}) {
  const radius = 44;
  const arcSegments = segments.reduce<
    {
      label: string;
      color: string;
      d: string;
      nextDeg: number;
    }[]
  >((acc, seg) => {
    const startDeg = acc.length > 0 ? acc[acc.length - 1].nextDeg : -90;
    const sweepDeg = (seg.pct / 100) * 360;
    const gapDeg = sweepDeg > 8 ? 3.5 : 0;
    const endDeg = startDeg + Math.max(2, sweepDeg - gapDeg);
    acc.push({
      label: seg.label,
      color: seg.color,
      d: buildArcPath(60, 60, radius, startDeg, endDeg),
      nextDeg: startDeg + sweepDeg,
    });
    return acc;
  }, []);

  const numericCenter = Number(centerValue.replace(/[^0-9.,]/g, "").replace(",", "."));
  const centerIsPct = centerValue.endsWith("%") && Number.isFinite(numericCenter);

  return (
    <section className="flex h-full flex-col justify-between gap-4 rounded-[24px] bg-surface p-6 shadow-card">
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>

      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-col gap-3">
          <div>
            <p className="font-display text-2xl font-bold text-ink tabular-nums">
              {headline}
            </p>
            <p className="text-xs text-ink-muted">{subtitle}</p>
          </div>

          <ul className="flex flex-col gap-2 text-xs">
            {segments.map((seg) => (
              <li
                key={seg.label}
                className="flex items-center justify-between gap-3"
              >
                <span className="flex items-center gap-2 font-medium text-ink">
                  <span
                    style={{ backgroundColor: seg.color }}
                    className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                  />
                  {seg.label}
                </span>
                <span className="font-bold text-ink tabular-nums">
                  {seg.value}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative h-32 w-32 shrink-0 self-center">
          <svg viewBox="0 0 120 120" className="h-full w-full">
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#EDF2E6"
              strokeWidth="14"
            />
            {arcSegments.map((seg, idx) => (
              <AnimatedPath
                key={seg.label}
                d={seg.d}
                stroke={seg.color}
                strokeWidth="14"
                strokeLinecap="butt"
                delay={0.2 + idx * 0.1}
                duration={0.72}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-xl font-extrabold leading-none text-ink tabular-nums">
              {centerIsPct ? (
                <CountUp
                  value={numericCenter}
                  decimals={0}
                  suffix="%"
                  delay={0.22}
                />
              ) : (
                centerValue
              )}
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-ink-muted">
              {centerLabel}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
