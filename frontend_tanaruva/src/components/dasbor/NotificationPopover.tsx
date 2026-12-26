"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  EXPO,
  SlidingPill,
  StaggerRow,
} from "@/components/motion/TanaruvaMotion";
import { StatusBadge, buttonVariants } from "@/components/ui";
import type { NotificationItem } from "./nav-config";

interface NotificationPopoverProps {
  items: NotificationItem[];
  onMarkAllRead: () => void;
  onMarkItemRead: (id: string) => void;
  onClose: () => void;
}

type FilterKey = "semua" | "unread" | "kuota_panen";

/**
 * Floating Notification Card (FigCraft 9949)
 * - Permukaan borderless #FFFBF5 rounded-[24px] + shadow-modal
 */
export function NotificationPopover({
  items,
  onMarkAllRead,
  onMarkItemRead,
  onClose,
}: NotificationPopoverProps) {
  const [filter, setFilter] = React.useState<FilterKey>("semua");

  const unreadCount = items.filter((i) => i.unread).length;

  const filteredItems = React.useMemo(() => {
    if (filter === "unread") return items.filter((i) => i.unread);
    if (filter === "kuota_panen") {
      return items.filter((i) => i.kategori === "kuota_panen");
    }
    return items;
  }, [items, filter]);

  return (
    <motion.section
      role="dialog"
      aria-label="Notifikasi Tanaruva"
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.24, ease: EXPO }}
      className="fixed top-[72px] right-3 z-50 flex max-h-[calc(100vh-92px)] w-[min(430px,calc(100vw-1.5rem))] flex-col gap-3.5 overflow-hidden rounded-[24px] bg-surface p-5 shadow-modal sm:right-6"
    >
      {/* Header Notifikasi */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            Notifikasi
          </h2>
          <p className="text-xs text-ink-muted tabular-nums">
            {unreadCount > 0
              ? `${unreadCount} pembaruan belum dibaca`
              : "Semua pembaruan sudah dibaca"}
          </p>
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-ink px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface-soft disabled:opacity-40 sm:min-h-9 cursor-pointer"
        >
          Tandai semua dibaca
        </button>
      </div>

      {/* 3 Tab Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ["semua", "Semua"],
            ["unread", `Belum Dibaca ${unreadCount}`],
            ["kuota_panen", "Kuota & Panen"],
          ] as const
        ).map(([key, label]) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={[
                "relative inline-flex min-h-11 items-center rounded-full px-3.5 text-xs font-semibold transition-colors sm:min-h-9 cursor-pointer tabular-nums",
                active
                  ? "text-surface"
                  : "bg-surface-soft text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {active ? <SlidingPill layoutId="notif-filter-pill" /> : null}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Daftar Item Notifikasi */}
      <div className="flex flex-col gap-2.5 overflow-y-auto pr-0.5">
        {filteredItems.length === 0 ? (
          <div className="rounded-[16px] bg-surface-soft p-5 text-center text-xs text-ink-muted">
            Tidak ada notifikasi pada kategori ini.
          </div>
        ) : (
          filteredItems.map((item, idx) => {
            const cardBg =
              item.badgeTone === "penuh"
                ? "bg-penuh-bg/75"
                : item.badgeTone === "waspada"
                ? "bg-waspada-soft"
                : item.unread
                ? "bg-aman-soft/75"
                : "bg-surface-soft";

            return (
              <StaggerRow key={item.id} index={idx} baseDelay={0.04}>
                <div
                  onClick={() => onMarkItemRead(item.id)}
                  className={[
                    "flex flex-col gap-2 rounded-[16px] p-4 transition-opacity cursor-pointer",
                    cardBg,
                    item.unread ? "opacity-100" : "opacity-80",
                  ].join(" ")}
                >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge tone={item.badgeTone} size="sm">
                    {item.badge}
                  </StatusBadge>
                  <span className="text-[11px] font-medium text-ink-muted">
                    {item.waktu}
                  </span>
                </div>

                <p className="text-sm font-bold text-ink">{item.judul}</p>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {item.deskripsi}
                </p>

                {item.primaryAction || item.secondaryAction ? (
                  <div className="mt-1 flex flex-wrap gap-2">
                    {item.primaryAction ? (
                      <Link
                        href={item.primaryAction.href}
                        onClick={onClose}
                        className={buttonVariants({
                          variant: "primary",
                          size: "sm",
                        })}
                      >
                        {item.primaryAction.label}
                      </Link>
                    ) : null}
                    {item.secondaryAction ? (
                      <Link
                        href={item.secondaryAction.href}
                        onClick={onClose}
                        className={buttonVariants({
                          variant: "secondary",
                          size: "sm",
                        })}
                      >
                        {item.secondaryAction.label}
                      </Link>
                    ) : null}
                  </div>
                ) : null}
                </div>
              </StaggerRow>
            );
          })
        )}
      </div>

      {/* Footer Card */}
      <div className="border-t border-divider pt-3 text-center">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-11 items-center text-xs font-bold text-ink hover:text-forest sm:min-h-9 cursor-pointer"
        >
          Tutup Panel Notifikasi
        </button>
      </div>
    </motion.section>
  );
}
