"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  Building2,
  ClipboardList,
  Handshake,
  LayoutGrid,
  Leaf,
  Map,
  Package,
  Scale,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { EXPO, SlidingPill } from "@/components/motion/TanaruvaMotion";
import { ConfirmationModal } from "@/components/ui";
import { logoutAccountAction } from "@/lib/auth-actions";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/actions/notification-actions";
import type { UserProfile } from "@/lib/domain";
import {
  ROLE_NAV_CONFIG,
  type NavIconKey,
  type NotificationItem,
} from "./nav-config";
import { NotificationPopover } from "./NotificationPopover";
import { ProfilePopover } from "./ProfilePopover";

interface DasborShellProps {
  profile: UserProfile;
  initialNotifications?: NotificationItem[];
  children: React.ReactNode;
}

function NavIcon({
  icon,
  className = "h-5 w-5",
}: {
  icon: NavIconKey;
  className?: string;
}) {
  switch (icon) {
    case "dasbor":
      return <LayoutGrid className={className} aria-hidden="true" />;
    case "rencana":
      return <Sprout className={className} aria-hidden="true" />;
    case "panen":
      return <Package className={className} aria-hidden="true" />;
    case "klinik":
      return <Leaf className={className} aria-hidden="true" />;
    case "peta":
      return <Map className={className} aria-hidden="true" />;
    case "lahan":
      return <Sprout className={className} aria-hidden="true" />;
    case "kebutuhan":
      return <ClipboardList className={className} aria-hidden="true" />;
    case "kesepakatan":
      return <Handshake className={className} aria-hidden="true" />;
    case "profil":
      return <Building2 className={className} aria-hidden="true" />;
    case "verifikasi":
      return <ShieldCheck className={className} aria-hidden="true" />;
    case "kuota":
      return <Scale className={className} aria-hidden="true" />;
    case "penyaluran":
      return <Truck className={className} aria-hidden="true" />;
    case "pustaka":
      return <BookOpen className={className} aria-hidden="true" />;
  }
}

export function DasborShell({
  profile,
  initialNotifications = [],
  children,
}: DasborShellProps) {
  const pathname = usePathname();
  const config = ROLE_NAV_CONFIG[profile.role];

  const [openPopover, setOpenPopover] = React.useState<
    "none" | "notif" | "profile"
  >("none");
  const [logoutModalOpen, setLogoutModalOpen] = React.useState(false);
  const [isLoggingOut, startLogout] = React.useTransition();

  const [markedReadIds, setMarkedReadIds] = React.useState<string[]>([]);

  const notifications = React.useMemo(() => {
    if (markedReadIds.length === 0) return initialNotifications;
    const readSet = new Set(markedReadIds);
    return initialNotifications.map((item) =>
      readSet.has(item.id) ? { ...item, unread: false } : item
    );
  }, [initialNotifications, markedReadIds]);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const getDynamicBadgeCount = (navId: string): number | undefined => {
    const stats = profile.stats;
    if (!stats) return undefined;
    if (profile.role === "petani" && navId === "panen") {
      return stats.tawaranMasukMenunggu > 0
        ? stats.tawaranMasukMenunggu
        : undefined;
    }
    if (profile.role === "mitra_serap" && navId === "kesepakatan") {
      return stats.kesepakatanAktifDiterima > 0
        ? stats.kesepakatanAktifDiterima
        : undefined;
    }
    if (profile.role === "pemantau" && navId === "verifikasi") {
      return stats.antreanVerifikasiCount > 0
        ? stats.antreanVerifikasiCount
        : undefined;
    }
    return undefined;
  };

  React.useEffect(() => {
    if (openPopover === "none") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPopover("none");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openPopover]);

  const isNavActive = (href: string) => {
    if (href === config.homeHref) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleMarkAllRead = () => {
    setMarkedReadIds((prev) => [
      ...new Set([...prev, ...initialNotifications.map((n) => n.id)]),
    ]);
    void markAllNotificationsReadAction();
  };

  const handleMarkItemRead = (id: string) => {
    setMarkedReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    void markNotificationReadAction(id);
  };

  const handleConfirmLogout = () => {
    startLogout(async () => {
      await logoutAccountAction();
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Topbar Mobile (< md): Latar Hijau Tua #1E4D16 + Lencana Notifikasi Kuning + Avatar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-forest px-4 text-ink-on-dark shadow-card-sm md:hidden">
        <Link
          href={config.homeHref}
          className="flex min-h-11 items-center gap-2"
        >
          <Image
            src="/images/tanaruva-logo.png"
            alt="Logo Tanaruva"
            width={28}
            height={27}
            sizes="28px"
            className="h-7 w-auto object-contain"
          />
          <span className="font-display text-xl font-extrabold tracking-tight text-ink-on-dark">
            tanaruva
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Buka notifikasi"
            onClick={() =>
              setOpenPopover((prev) => (prev === "notif" ? "none" : "notif"))
            }
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-waspada-accent px-3.5 text-xs font-bold text-ink cursor-pointer tabular-nums"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span>{unreadCount > 0 ? `${unreadCount} Baru` : "Info"}</span>
          </button>

          <button
            type="button"
            aria-label={`Buka profil ${profile.nama}`}
            onClick={() =>
              setOpenPopover((prev) =>
                prev === "profile" ? "none" : "profile"
              )
            }
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface font-display text-xs font-bold text-forest cursor-pointer"
          >
            {profile.inisial}
          </button>
        </div>
      </header>

      {/* Topbar Desktop (>= md): Logo + Pill Navigasi Tengah + Notifikasi + Avatar RBAC */}
      <header className="sticky top-0 z-30 hidden h-[76px] w-full bg-canvas/95 backdrop-blur-xs md:block">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-4 px-6 lg:px-8">
          <Link
            href={config.homeHref}
            className="flex shrink-0 items-center gap-3 rounded-full"
          >
            <Image
              src="/images/tanaruva-logo.png"
              alt="Logo Tanaruva"
              width={36}
              height={34}
              sizes="36px"
              className="h-9 w-auto object-contain"
            />
            <div className="flex flex-col leading-tight">
              <span className="font-display text-xl font-extrabold tracking-tight text-ink">
                tanaruva
              </span>
              <span className="max-w-[200px] truncate text-[11px] font-medium text-ink-muted">
                {profile.organisasi}
              </span>
            </div>
          </Link>

          {/* Pill Navigasi Topbar (Desktop) */}
          <nav
            aria-label="Navigasi dasbor"
            className="hidden items-center gap-1 rounded-full bg-surface p-1.5 shadow-card-sm lg:flex"
          >
            {config.topbarItems.map((item) => {
              const active = isNavActive(item.href);
              const liveBadgeCount = getDynamicBadgeCount(item.id);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "relative inline-flex min-h-9 items-center gap-2 rounded-full px-4 text-sm transition-colors",
                    active
                      ? "font-semibold text-surface"
                      : "font-medium text-ink-muted hover:bg-surface-soft hover:text-ink",
                  ].join(" ")}
                >
                  {active ? <SlidingPill layoutId="dasbor-topbar-pill" /> : null}
                  <span className="relative z-10">{item.label}</span>
                  {liveBadgeCount ? (
                    <span
                      className={[
                        "relative z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                        active
                          ? "bg-lime text-ink"
                          : item.id === "verifikasi"
                          ? "bg-penuh-bg text-penuh-text"
                          : "bg-aman-bg text-forest",
                      ].join(" ")}
                    >
                      {liveBadgeCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Kanan: Notifikasi + Profil Avatar */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Buka panel notifikasi"
              aria-expanded={openPopover === "notif"}
              onClick={() =>
                setOpenPopover((prev) => (prev === "notif" ? "none" : "notif"))
              }
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-card-sm transition-colors hover:bg-surface-soft cursor-pointer"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-surface tabular-nums">
                  {unreadCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              aria-label={`Buka kartu profil ${profile.nama}`}
              aria-expanded={openPopover === "profile"}
              onClick={() =>
                setOpenPopover((prev) =>
                  prev === "profile" ? "none" : "profile"
                )
              }
              className="inline-flex h-11 items-center gap-2.5 rounded-full bg-surface py-1 pr-3.5 pl-1.5 shadow-card-sm transition-colors hover:bg-surface-soft cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest font-display text-xs font-bold text-surface">
                {profile.inisial}
              </span>
              <span className="hidden max-w-[140px] truncate text-xs font-bold text-ink xl:inline">
                {profile.nama}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Area Kerja Utama: Sidebar Rail Kiri Desktop (#11120D) + Konten */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-5 px-4 pt-4 pb-24 md:px-6 md:pb-10 lg:px-8">
        {/* Sidebar Rail Desktop (#11120D dengan ikon monokrom 20px + Tooltip hover) */}
        <aside
          aria-label="Menu samping cepat"
          className="hidden shrink-0 md:flex md:flex-col"
        >
          <div className="sticky top-24 flex w-14 flex-col items-center gap-2 rounded-full bg-ink px-2 py-3 shadow-modal">
            {config.sidebarItems.map((item) => {
              const active = isNavActive(item.href);
              const liveBadgeCount = getDynamicBadgeCount(item.id);
              return (
                <div key={item.id} className="group relative flex items-center">
                  <Link
                    href={item.href}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "relative flex h-11 w-11 items-center justify-center rounded-full transition-colors",
                      active
                        ? "bg-forest text-lime"
                        : "text-sage hover:bg-surface/10 hover:text-lime",
                    ].join(" ")}
                  >
                    <NavIcon icon={item.icon} className="h-5 w-5" />
                    {liveBadgeCount ? (
                      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-waspada-accent" />
                    ) : null}
                  </Link>

                  {/* Tooltip pill sebelum diklik (muncul saat hover/focus) */}
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute left-[56px] z-40 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-surface opacity-0 shadow-tooltip transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}

            <div className="my-1 h-px w-6 bg-surface/15" />

            <div className="group relative flex items-center">
              <button
                type="button"
                aria-label="Notifikasi"
                onClick={() =>
                  setOpenPopover((prev) =>
                    prev === "notif" ? "none" : "notif"
                  )
                }
                className={[
                  "relative flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer",
                  openPopover === "notif"
                    ? "bg-forest text-lime"
                    : "text-sage hover:bg-surface/10 hover:text-lime",
                ].join(" ")}
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {unreadCount > 0 ? (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-waspada-accent" />
                ) : null}
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute left-[56px] z-40 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-surface opacity-0 shadow-tooltip transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
              >
                Notifikasi
              </span>
            </div>
          </div>
        </aside>

        {/* Konten Dasbor */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Mobile Bottom Navigation (< md): #11120D, h=64px, rounded-t-[20px], 4 tab, touch target >= 44x44px */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around rounded-t-[20px] bg-ink px-2 shadow-modal md:hidden"
      >
        {config.mobileTabs.map((tab) => {
          const active = isNavActive(tab.href);
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={[
                "flex h-full min-h-[44px] min-w-[44px] flex-1 flex-col items-center justify-center gap-1 rounded-[14px] transition-colors",
                active ? "text-lime" : "text-sage hover:text-surface",
              ].join(" ")}
            >
              <NavIcon icon={tab.icon} className="h-5 w-5" />
              <span className="text-[11px] font-semibold leading-none">
                {tab.shortLabel}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Backdrop Popover & Floating Notification / RBAC Profile Popovers */}
      <AnimatePresence>
        {openPopover !== "none" ? (
          <motion.div
            key="popover-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EXPO }}
            onClick={() => setOpenPopover("none")}
            className="fixed inset-0 z-40 bg-ink/15"
          />
        ) : null}

        {openPopover === "notif" ? (
          <NotificationPopover
            key="notif-popover"
            items={notifications}
            onMarkAllRead={handleMarkAllRead}
            onMarkItemRead={handleMarkItemRead}
            onClose={() => setOpenPopover("none")}
          />
        ) : null}

        {openPopover === "profile" ? (
          <ProfilePopover
            key="profile-popover"
            profile={profile}
            unreadNotificationsCount={unreadCount}
            onClose={() => setOpenPopover("none")}
            onOpenNotifications={() => setOpenPopover("notif")}
            onRequestLogout={() => setLogoutModalOpen(true)}
          />
        ) : null}
      </AnimatePresence>

      {/* Overlay 21 · Modal Konfirmasi Keluar Akun */}
      <ConfirmationModal
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        isConfirming={isLoggingOut}
        badgeLabel="Keamanan Sesi Akun"
        badgeTone="aman"
        title="Keluar dari Akun Tanaruva?"
        description="Sesi Anda akan ditutup dengan aman. Seluruh data lahan, penawaran panen, dan kesepakatan tetap tersimpan."
        cancelLabel="Tetap Masuk"
        confirmLabel="Ya, Keluar"
        confirmVariant="destructive"
        maxWidthClass="max-w-[480px]"
      />
    </div>
  );
}
