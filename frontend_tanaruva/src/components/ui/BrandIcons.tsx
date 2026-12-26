import * as React from "react";

export interface BrandIconProps {
  size?: number;
  surface?: "light" | "dark";
  className?: string;
}

/**
 * Aturan Ikon Design System Tanaruva (Board 12635):
 * - 4-Tone Duotone Solid (32–64px) khusus identitas fitur, kartu, header, dan empty state.
 * - Tanpa stroke tipis. Untuk rail navigasi / bottom bar gunakan ikon monokrom 20px (lucide-react).
 */
function getPalette(surface: "light" | "dark") {
  if (surface === "dark") {
    return {
      primary: "#FFFBF5",
      leaf: "#BFD931",
      sage: "#4A8F2C",
      cream: "#1E4D16",
    };
  }
  return {
    primary: "#1E4D16",
    leaf: "#4A8F2C",
    sage: "#DCEEC9",
    cream: "#FFFBF5",
  };
}

export function IconDasbor({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="16" height="16" rx="5" fill={c.primary} />
      <rect x="24" y="4" width="16" height="10" rx="5" fill={c.sage} />
      <rect x="24" y="18" width="16" height="22" rx="5" fill={c.leaf} />
      <rect x="4" y="24" width="16" height="16" rx="5" fill={c.sage} />
      <rect x="9" y="10" width="6" height="4" rx="2" fill={c.cream} />
    </svg>
  );
}

export function IconPerencanaTanam({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="6" y="10" width="32" height="28" rx="8" fill={c.sage} />
      <rect x="6" y="10" width="32" height="10" rx="6" fill={c.primary} />
      <rect x="13" y="5" width="4" height="8" rx="2" fill={c.leaf} />
      <rect x="27" y="5" width="4" height="8" rx="2" fill={c.leaf} />
      <path
        d="M22 33C22 27.5 25.5 24 30 23.5C29.5 28.5 26.5 32.5 22 33Z"
        fill={c.primary}
      />
      <path
        d="M22 33C22 28.5 19 25.5 15 25C15.5 29.2 18 32.5 22 33Z"
        fill={c.leaf}
      />
    </svg>
  );
}

export function IconPetaPangan({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="5" y="10" width="34" height="26" rx="8" fill={c.sage} />
      <path d="M5 24L18 18L28 24L39 18V30C39 33.31 36.31 36 33 36H11C7.69 36 5 33.31 5 30V24Z" fill={c.leaf} />
      <circle cx="23" cy="18" r="8" fill={c.primary} />
      <circle cx="23" cy="18" r="3.2" fill={c.cream} />
    </svg>
  );
}

export function IconKuotaAman({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="22" cy="22" r="17" fill={c.sage} />
      <path d="M22 5A17 17 0 0 1 39 22H22V5Z" fill={c.leaf} />
      <path d="M22 5A17 17 0 0 0 8.5 32.2L22 22V5Z" fill={c.primary} />
      <circle cx="22" cy="22" r="7" fill={c.cream} />
      <circle cx="22" cy="22" r="3" fill={c.primary} />
    </svg>
  );
}

export function IconManajemenLahan({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="8" width="28" height="16" rx="6" fill={c.sage} />
      <rect x="8" y="15" width="28" height="16" rx="6" fill={c.leaf} />
      <rect x="12" y="22" width="28" height="16" rx="6" fill={c.primary} />
      <rect x="18" y="28" width="16" height="4" rx="2" fill={c.cream} />
    </svg>
  );
}

export function IconKebutuhanPratanam({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="8" y="8" width="28" height="32" rx="7" fill={c.primary} />
      <rect x="15" y="4" width="14" height="8" rx="4" fill={c.leaf} />
      <rect x="14" y="18" width="16" height="3.5" rx="1.5" fill={c.cream} />
      <rect x="14" y="24" width="12" height="3.5" rx="1.5" fill={c.cream} />
      <rect x="14" y="30" width="16" height="3.5" rx="1.5" fill={c.sage} />
    </svg>
  );
}

export function IconVerifikasiLapangan({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M7 11C7 7.686 9.686 5 13 5H31C34.314 5 37 7.686 37 11V21C37 30.941 28.941 39 19 39H25C15.059 39 7 30.941 7 21V11Z"
        fill={c.primary}
      />
      <circle cx="22" cy="21" r="8" fill={c.sage} />
      <circle cx="22" cy="21" r="4" fill={c.leaf} />
    </svg>
  );
}

export function IconPeriksaFotoDaun({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="5" y="11" width="34" height="26" rx="8" fill={c.primary} />
      <rect x="15" y="7" width="14" height="6" rx="3" fill={c.leaf} />
      <circle cx="22" cy="24" r="8" fill={c.sage} />
      <circle cx="22" cy="24" r="4" fill={c.leaf} />
      <circle cx="32" cy="17" r="2" fill={c.cream} />
    </svg>
  );
}

export function IconPustakaTani({
  size = 44,
  surface = "light",
  className = "",
}: BrandIconProps) {
  const c = getPalette(surface);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="6" y="8" width="16" height="28" rx="5" fill={c.primary} />
      <rect x="22" y="8" width="16" height="28" rx="5" fill={c.leaf} />
      <rect x="10" y="15" width="8" height="3" rx="1.5" fill={c.cream} />
      <rect x="10" y="21" width="6" height="3" rx="1.5" fill={c.sage} />
      <rect x="26" y="15" width="8" height="3" rx="1.5" fill={c.cream} />
      <rect x="26" y="21" width="8" height="3" rx="1.5" fill={c.sage} />
    </svg>
  );
}
