"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { EXPO } from "@/components/motion/TanaruvaMotion";
import { StatusBadge } from "@/components/ui";
import type { UserProfile } from "@/lib/domain";
import { ROLE_NAV_CONFIG } from "./nav-config";

interface ProfilePopoverProps {
  profile: UserProfile;
  unreadNotificationsCount: number;
  onClose: () => void;
  onOpenNotifications: () => void;
  onRequestLogout: () => void;
}

/**
 * 3 Varian RBAC Floating Profile Card (Petani, Mitra Serap, Pemantau):
 * - Menu khusus peran 100% terisolasi (zero leakage antar peran)
 * - Angka lencana diambil live dari PostgreSQL (profile.stats)
 * - Tombol Keluar dari Akun memicu ConfirmationModal (Overlay 21)
 */
export function ProfilePopover({
  profile,
  unreadNotificationsCount,
  onClose,
  onOpenNotifications,
  onRequestLogout,
}: ProfilePopoverProps) {
  const config = ROLE_NAV_CONFIG[profile.role];
  const metaRows = config.profileMeta(profile);
  const stats = profile.stats;

  const resolveShortcutBadge = (href: string, opensNotif?: boolean) => {
    if (opensNotif) {
      return unreadNotificationsCount > 0
        ? { text: `${unreadNotificationsCount} baru`, tone: "waspada" as const }
        : undefined;
    }
    if (!stats) return undefined;

    if (href === "/dasbor/petani/lahan") {
      return { text: `${stats.jumlahLahan} lahan`, tone: "aman" as const };
    }
    if (href === "/dasbor/mitra/kebutuhan") {
      return {
        text: `${stats.kebutuhanAktifCount} aktif`,
        tone: "aman" as const,
      };
    }
    if (href === "/dasbor/mitra/kesepakatan") {
      return {
        text: `${stats.totalKesepakatanCount} total`,
        tone: "waspada" as const,
      };
    }
    if (href === "/dasbor/pemantau/verifikasi") {
      return stats.antreanVerifikasiCount > 0
        ? {
            text: `${stats.antreanVerifikasiCount} antrean`,
            tone: "penuh" as const,
          }
        : { text: "Selesai", tone: "aman" as const };
    }
    return undefined;
  };

  return (
    <motion.section
      role="dialog"
      aria-label={`Profil ${profile.nama}`}
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.24, ease: EXPO }}
      className="fixed top-[72px] right-3 z-50 flex w-[min(368px,calc(100vw-1.5rem))] flex-col gap-3.5 rounded-[24px] bg-surface p-5 shadow-popover sm:right-6"
    >
      {/* Header Identitas Akun */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest font-display text-base font-bold text-surface">
          {profile.inisial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold text-ink">
            {profile.nama}
          </p>
          <p className="truncate text-xs text-ink-muted">{profile.email}</p>
          <div className="mt-1.5">
            <StatusBadge
              tone={
                profile.statusVerifikasi === "Terverifikasi"
                  ? "aman"
                  : "waspada"
              }
              size="sm"
            >
              {profile.badgeVerifikasi}
            </StatusBadge>
          </div>
        </div>
      </div>

      {/* Ringkasan Metadata Peran */}
      <dl className="flex flex-col gap-2 rounded-[16px] bg-surface-soft px-4 py-3 text-xs">
        {metaRows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3"
          >
            <dt className="text-ink-muted">{row.label}</dt>
            <dd
              className={[
                "truncate text-right font-semibold tabular-nums",
                row.highlight ? "text-forest" : "text-ink",
              ].join(" ")}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Menu Pintasan Terisolasi Sesuai Peran Aktif */}
      <nav aria-label="Menu akun" className="flex flex-col gap-1">
        {config.profileShortcuts.map((item) => {
          const liveBadge = resolveShortcutBadge(
            item.href,
            item.opensNotifications
          );
          if (item.opensNotifications) {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNotifications();
                }}
                className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[12px] px-3 text-left text-[13px] font-semibold text-ink transition-colors hover:bg-surface-soft cursor-pointer"
              >
                <span>{item.label}</span>
                {liveBadge ? (
                  <StatusBadge tone={liveBadge.tone} size="sm">
                    {liveBadge.text}
                  </StatusBadge>
                ) : (
                  <ArrowRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                )}
              </button>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onClose}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[12px] px-3 text-left text-[13px] font-semibold text-ink transition-colors hover:bg-surface-soft"
            >
              <span>{item.label}</span>
              {liveBadge ? (
                <StatusBadge tone={liveBadge.tone} size="sm">
                  {liveBadge.text}
                </StatusBadge>
              ) : (
                <ArrowRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Tombol Keluar dari Akun -> memicu ConfirmationModal (Overlay 21) */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onRequestLogout();
        }}
        className="mt-1 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-penuh-bg/60 px-4 text-sm font-bold text-danger transition-colors hover:bg-penuh-bg cursor-pointer"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Keluar dari Akun
      </button>
    </motion.section>
  );
}
