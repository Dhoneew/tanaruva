"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { EXPO, SlidingPill } from "@/components/motion/TanaruvaMotion";
import { StatusBadge } from "@/components/ui";
import { switchDemoRoleAction } from "@/lib/auth-actions";
import type { DemoProfile, UserRole } from "@/lib/mock-data";
import { ROLE_NAV_CONFIG } from "./nav-config";

interface ProfilePopoverProps {
  profile: DemoProfile;
  onClose: () => void;
  onOpenNotifications: () => void;
  onRequestLogout: () => void;
}

const DEMO_ROLE_PILLS: { role: UserRole; label: string }[] = [
  { role: "petani", label: "Petani" },
  { role: "mitra_serap", label: "Mitra Serap" },
  { role: "pemantau", label: "Pemantau" },
];

/**
 * 3 Varian RBAC Floating Profile Card (FigCraft 9998 Petani, 12907 Mitra Serap, 12953 Pemantau):
 * - Menu khusus peran 100% terisolasi (zero leakage antar peran)
 * - Pil aktif #11120D pada Pintasan Ganti Peran Demo selalu sinkron dengan profile.role
 * - Tombol Keluar dari Akun memicu ConfirmationModal (Overlay 21)
 */
export function ProfilePopover({
  profile,
  onClose,
  onOpenNotifications,
  onRequestLogout,
}: ProfilePopoverProps) {
  const [isSwitching, startTransition] = React.useTransition();
  const [pendingRole, setPendingRole] = React.useState<UserRole | null>(null);

  const config = ROLE_NAV_CONFIG[profile.role];
  const metaRows = config.profileMeta(profile);

  const handleSwitchRole = (targetRole: UserRole) => {
    if (targetRole === profile.role || isSwitching) return;
    setPendingRole(targetRole);
    startTransition(async () => {
      await switchDemoRoleAction(targetRole);
    });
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
            <StatusBadge tone="aman" size="sm">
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
                {item.badge ? (
                  <StatusBadge tone={item.badgeTone ?? "aman"} size="sm">
                    {item.badge}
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
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[12px] px-3 text-[13px] font-semibold text-ink transition-colors hover:bg-surface-soft"
            >
              <span>{item.label}</span>
              {item.badge ? (
                <StatusBadge tone={item.badgeTone ?? "aman"} size="sm">
                  {item.badge}
                </StatusBadge>
              ) : (
                <ArrowRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Pintasan Ganti Peran Demo (Pil Aktif #11120D selalu sinkron dengan profile.role) */}
      <div className="flex flex-col gap-2 border-t border-divider pt-3">
        <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
          Pintasan Ganti Peran Demo
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {DEMO_ROLE_PILLS.map((pill) => {
            const isActive = profile.role === pill.role;
            const isLoadingThis = isSwitching && pendingRole === pill.role;
            return (
              <button
                key={pill.role}
                type="button"
                disabled={isSwitching}
                aria-pressed={isActive}
                onClick={() => handleSwitchRole(pill.role)}
                className={[
                  "relative inline-flex min-h-11 items-center justify-center rounded-full px-2.5 text-xs font-bold transition-colors sm:min-h-10 cursor-pointer disabled:opacity-60",
                  isActive
                    ? "text-surface"
                    : "bg-aman-bg text-forest hover:bg-sage",
                ].join(" ")}
              >
                {isActive ? (
                  <SlidingPill layoutId="profile-demo-role-pill" />
                ) : null}
                <span className="relative z-10">
                  {isLoadingThis ? "Muat..." : pill.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tombol Keluar dari Akun -> memicu ConfirmationModal (Overlay 21) */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onRequestLogout();
        }}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-penuh-bg/60 px-4 text-sm font-bold text-danger transition-colors hover:bg-penuh-bg cursor-pointer"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Keluar dari Akun
      </button>
    </motion.section>
  );
}
