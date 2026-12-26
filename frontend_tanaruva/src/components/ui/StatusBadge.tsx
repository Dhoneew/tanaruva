import * as React from "react";

export type StatusBadgeTone =
  | "aman"
  | "waspada"
  | "penuh"
  | "penuh-solid"
  | "lime"
  | "netral";

const TONE_CLASSES: Record<StatusBadgeTone, string> = {
  aman: "bg-aman-bg text-aman-text",
  waspada: "bg-waspada-bg text-waspada-text",
  penuh: "bg-penuh-bg text-penuh-text",
  "penuh-solid": "bg-danger text-surface",
  lime: "bg-lime text-ink",
  netral: "bg-netral-bg text-netral-text",
};

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: StatusBadgeTone;
  size?: "sm" | "md";
  /** Menjaga lebar lencana seragam pada daftar 3-kolom anti-zigzag */
  fixedWidth?: boolean;
}

/**
 * Lencana status semantik Tanaruva:
 * - Tanpa ikon titik / segitiga lama agar tampilan tetap clean
 * - Seluruh pasangan warna terkalibrasi WCAG AA >= 4,5:1
 */
export function StatusBadge({
  tone = "aman",
  size = "md",
  fixedWidth = false,
  className = "",
  children,
  ...props
}: StatusBadgeProps) {
  const sizeClass =
    size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs";

  return (
    <span
      className={[
        "inline-flex items-center justify-center rounded-full font-sans font-bold leading-none whitespace-nowrap tabular-nums",
        TONE_CLASSES[tone],
        sizeClass,
        fixedWidth ? "min-w-[116px]" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </span>
  );
}
