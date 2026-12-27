"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BACK } from "@/components/motion/TanaruvaMotion";
import { Button } from "./Button";
import { StatusBadge, type StatusBadgeTone } from "./StatusBadge";

export type ToastVariant = "success" | "error" | "warning";

export interface ToastProps {
  open: boolean;
  variant: ToastVariant;
  badgeLabel?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  onClose: () => void;
  /** Non-floating inline preview mode untuk showcase / panduan */
  inline?: boolean;
}

const DEFAULT_BADGE: Record<
  ToastVariant,
  { label: string; tone: StatusBadgeTone }
> = {
  success: { label: "Berhasil Disimpan", tone: "aman" },
  error: { label: "Perlu Perbaikan Data", tone: "penuh" },
  warning: { label: "Perhatian Kuota", tone: "waspada" },
};

/**
 * Toast Sukses & Error Tanaruva (Overlay 12 & Overlay 13 FigCraft):
 * - Permukaan borderless #FFFBF5 rounded-[24px] + shadow-modal
 * - Tombol Tutup seragam outline 1.5px #11120D
 */
export function Toast({
  open,
  variant,
  badgeLabel,
  title,
  description,
  actionLabel,
  onAction,
  onClose,
  inline = false,
}: ToastProps) {
  const meta = DEFAULT_BADGE[variant];

  React.useEffect(() => {
    if (!open || inline || variant === "error") return;
    const timer = window.setTimeout(() => {
      onClose();
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [open, inline, variant, onClose]);

  const card = (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      className="flex w-full max-w-[440px] flex-col gap-3 rounded-[24px] bg-surface px-6 py-5 shadow-modal"
    >
      <div className="flex items-center justify-between gap-3">
        <StatusBadge tone={meta.tone} size="sm">
          {badgeLabel ?? meta.label}
        </StatusBadge>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-8 items-center justify-center rounded-full border-[1.5px] border-ink bg-transparent px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface-soft cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          Tutup
        </button>
      </div>

      <p className="text-base font-bold leading-snug text-ink">{title}</p>

      <p className="text-[13px] leading-relaxed text-ink-subtle">
        {description}
      </p>

      {actionLabel && onAction ? (
        <div className="mt-1 flex justify-end">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );

  if (inline) {
    return open ? card : null;
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="tanaruva-toast"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.3, ease: BACK }}
          className="fixed right-4 bottom-4 z-[80] w-[calc(100%-2rem)] max-w-[440px] sm:right-6 sm:bottom-6"
        >
          {card}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
