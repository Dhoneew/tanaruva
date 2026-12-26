"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EXPO } from "@/components/motion/TanaruvaMotion";
import { Button, type ButtonVariant } from "./Button";
import { StatusBadge, type StatusBadgeTone } from "./StatusBadge";

export interface ConfirmationSummaryItem {
  text: string;
  tone?: "default" | "muted" | "danger";
}

export interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  badgeLabel: string;
  badgeTone?: StatusBadgeTone;
  title: string;
  description?: string;
  summaryItems?: ConfirmationSummaryItem[];
  summaryTone?: "soft" | "danger";
  cancelLabel?: string;
  confirmLabel: string;
  confirmVariant?: ButtonVariant;
  isConfirming?: boolean;
  maxWidthClass?: string;
}

/**
 * Modal Konfirmasi Aksi Krusial / Destruktif Tanaruva
 * Mencakup 3 pola terverifikasi FigCraft:
 * - Overlay 19: Konfirmasi Batalkan Penawaran (destructive)
 * - Overlay 20: Validasi Penghapusan Akun (guard box merah + cek kesepakatan)
 * - Overlay 21: Konfirmasi Keluar Akun (keamanan sesi)
 */
export function ConfirmationModal({
  open,
  onClose,
  onConfirm,
  badgeLabel,
  badgeTone = "penuh",
  title,
  description,
  summaryItems,
  summaryTone = "soft",
  cancelLabel = "Kembali",
  confirmLabel,
  confirmVariant = "destructive",
  isConfirming = false,
  maxWidthClass = "max-w-[540px]",
}: ConfirmationModalProps) {
  const titleId = React.useId();
  const descId = React.useId();

  React.useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isConfirming) {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isConfirming, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="tanaruva-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: EXPO }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
          onClick={() => {
            if (!isConfirming) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.28, ease: EXPO }}
            onClick={(event) => event.stopPropagation()}
            className={[
              "w-full rounded-[24px] bg-surface p-7 sm:p-8 shadow-modal",
              maxWidthClass,
            ].join(" ")}
          >
            <div className="flex flex-col gap-4">
              <div>
                <StatusBadge tone={badgeTone} size="sm">
                  {badgeLabel}
                </StatusBadge>
              </div>

              <h2
                id={titleId}
                className="font-display text-[22px] font-bold leading-snug text-ink"
              >
                {title}
              </h2>

              {summaryItems && summaryItems.length > 0 ? (
                <div
                  className={[
                    "flex flex-col gap-1.5 rounded-[14px] px-4 py-3.5",
                    summaryTone === "danger"
                      ? "bg-penuh-bg"
                      : "bg-surface-soft",
                  ].join(" ")}
                >
                  {summaryItems.map((item, idx) => (
                    <p
                      key={idx}
                      className={[
                        "text-[13px] leading-relaxed",
                        item.tone === "danger"
                          ? "font-semibold text-penuh-text"
                          : item.tone === "muted"
                          ? "font-normal text-ink-muted"
                          : "font-semibold text-ink",
                      ].join(" ")}
                    >
                      {item.text}
                    </p>
                  ))}
                </div>
              ) : null}

              {description ? (
                <p
                  id={descId}
                  className="text-[13px] leading-relaxed text-ink-muted"
                >
                  {description}
                </p>
              ) : null}

              <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={onClose}
                  disabled={isConfirming}
                >
                  {cancelLabel}
                </Button>
                <Button
                  variant={confirmVariant}
                  size="md"
                  onClick={onConfirm}
                  isLoading={isConfirming}
                >
                  {confirmLabel}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
