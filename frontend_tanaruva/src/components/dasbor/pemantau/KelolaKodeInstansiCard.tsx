"use client";

import * as React from "react";
import { Copy, KeyRound, Plus } from "lucide-react";
import {
  Button,
  ConfirmationModal,
  StatusBadge,
  Toast,
  type ToastVariant,
} from "@/components/ui";
import type { LiveKodeInstansiItem } from "@/lib/dasbor-api";
import {
  terbitkanKodeInstansiAction,
  ubahStatusKodeInstansiAction,
} from "@/lib/actions/pemantau-actions";

export function KelolaKodeInstansiCard({
  initialItems,
}: {
  initialItems: LiveKodeInstansiItem[];
}) {
  const [items, setItems] = React.useState<LiveKodeInstansiItem[]>(initialItems);
  const [showForm, setShowForm] = React.useState(false);
  const [instansi, setInstansi] = React.useState("");
  const [kodeManual, setKodeManual] = React.useState("");
  const [kuotaMaks, setKuotaMaks] = React.useState("10");
  const [confirmDeactivate, setConfirmDeactivate] =
    React.useState<LiveKodeInstansiItem | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  const handleCopy = async (kode: string) => {
    try {
      await navigator.clipboard.writeText(kode);
      setToast({
        open: true,
        variant: "success",
        title: "Kode Instansi Disalin",
        description: `Kode ${kode} siap dibagikan secara internal ke petugas PPL.`,
      });
    } catch {
      setToast({
        open: true,
        variant: "error",
        title: "Gagal Menyalin",
        description: `Salin manual kode: ${kode}`,
      });
    }
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await terbitkanKodeInstansiAction({
        kode: kodeManual.trim() || undefined,
        instansi,
        kuotaMaks: Number(kuotaMaks) || 10,
      });

      if (res.status === "error") {
        setToast({
          open: true,
          variant: "error",
          title: res.title ?? "Gagal Menerbitkan Kode",
          description: res.message ?? "",
        });
        return;
      }

      const created = res.data as LiveKodeInstansiItem | undefined;
      if (created?.kode) {
        setItems((prev) => [created, ...prev]);
      }
      setInstansi("");
      setKodeManual("");
      setKuotaMaks("10");
      setShowForm(false);
      setToast({
        open: true,
        variant: "success",
        title: res.title ?? "Kode Instansi Diterbitkan",
        description: res.message ?? "",
      });
    });
  };

  const handleToggleStatus = (item: LiveKodeInstansiItem, nextActive: boolean) => {
    startTransition(async () => {
      const res = await ubahStatusKodeInstansiAction({
        kode: item.kode,
        isActive: nextActive,
      });

      if (res.status === "error") {
        setToast({
          open: true,
          variant: "error",
          title: res.title ?? "Gagal Mengubah Status",
          description: res.message ?? "",
        });
        return;
      }

      setItems((prev) =>
        prev.map((row) =>
          row.kode === item.kode ? { ...row, isActive: nextActive } : row
        )
      );
      setConfirmDeactivate(null);
      setToast({
        open: true,
        variant: "success",
        title: res.title ?? "Status Kode Diperbarui",
        description: res.message ?? "",
      });
    });
  };

  return (
    <>
      <section className="flex flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-card">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <KeyRound className="h-4 w-4 text-forest" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-ink">
                Kelola Kode Instansi Pemantau (PPL)
              </h2>
              <StatusBadge tone="aman" size="sm">
                Khusus Pemantau Utama
              </StatusBadge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Hanya akun pengelola sistem yang dapat menerbitkan atau
              menonaktifkan kode akses pendaftaran petugas Pemantau DTPHP &amp;
              PPL.
            </p>
          </div>

          <Button
            type="button"
            variant={showForm ? "secondary" : "primary"}
            size="md"
            onClick={() => setShowForm((prev) => !prev)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {showForm ? "Tutup Form" : "Terbitkan Kode Baru"}
          </Button>
        </div>

        {showForm ? (
          <form
            onSubmit={handleCreate}
            className="grid grid-cols-1 gap-3.5 rounded-[18px] bg-surface-soft p-5 md:grid-cols-12 md:items-end"
          >
            <div className="flex flex-col gap-1.5 md:col-span-5">
              <label
                htmlFor="kode-instansi-nama"
                className="text-xs font-bold text-ink"
              >
                Nama Unit / BPP Kecamatan
              </label>
              <input
                id="kode-instansi-nama"
                type="text"
                required
                minLength={4}
                maxLength={140}
                value={instansi}
                onChange={(e) => setInstansi(e.target.value)}
                placeholder="Contoh: BPP Kecamatan Kepanjen & Gondanglegi"
                className="min-h-12 rounded-[14px] bg-surface px-4 text-sm text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-3">
              <label
                htmlFor="kode-instansi-custom"
                className="text-xs font-bold text-ink"
              >
                Kode (kosongkan = otomatis)
              </label>
              <input
                id="kode-instansi-custom"
                type="text"
                maxLength={32}
                value={kodeManual}
                onChange={(e) => setKodeManual(e.target.value.toUpperCase())}
                placeholder="MLG-DTPHP-2026-XXXX"
                className="min-h-12 rounded-[14px] bg-surface px-4 font-mono text-xs font-bold text-ink placeholder:font-sans placeholder:font-normal placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label
                htmlFor="kode-instansi-kuota"
                className="text-xs font-bold text-ink"
              >
                Kuota Petugas
              </label>
              <input
                id="kode-instansi-kuota"
                type="number"
                min={1}
                max={200}
                required
                value={kuotaMaks}
                onChange={(e) => setKuotaMaks(e.target.value)}
                className="min-h-12 rounded-[14px] bg-surface px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
              />
            </div>

            <div className="md:col-span-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                isLoading={isPending}
                loadingLabel="Menyimpan..."
              >
                Terbitkan
              </Button>
            </div>
          </form>
        ) : null}

        {/* List 3-kolom anti-zigzag */}
        <div className="flex flex-col gap-2.5">
          {items.map((item) => (
            <div
              key={item.kode}
              className="grid grid-cols-1 items-center gap-3 rounded-[16px] bg-surface-soft px-4 py-3.5 md:grid-cols-[240px_1fr_auto] md:gap-4"
            >
              <div className="flex items-center gap-2">
                <code className="rounded-[10px] bg-surface px-2.5 py-1.5 font-mono text-xs font-bold text-forest tabular-nums">
                  {item.kode}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(item.kode)}
                  aria-label={`Salin kode ${item.kode}`}
                  title="Salin kode instansi"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink transition-colors hover:bg-surface-sage cursor-pointer"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">
                  {item.instansi}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                  Terpakai {item.terpakai} dari {item.kuotaMaks} petugas · Sisa{" "}
                  {item.sisaKuota} slot
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <StatusBadge tone={item.isActive ? "aman" : "netral"} size="sm">
                  {item.isActive ? "Aktif" : "Nonaktif"}
                </StatusBadge>
                {item.isActive ? (
                  <Button
                    type="button"
                    variant="destructive-outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => setConfirmDeactivate(item)}
                  >
                    Nonaktifkan
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleToggleStatus(item, true)}
                  >
                    Aktifkan
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ConfirmationModal
        open={Boolean(confirmDeactivate)}
        onClose={() => setConfirmDeactivate(null)}
        onConfirm={() => {
          if (confirmDeactivate) {
            handleToggleStatus(confirmDeactivate, false);
          }
        }}
        badgeLabel="Konfirmasi Keamanan"
        badgeTone="penuh"
        title={`Nonaktifkan Kode ${confirmDeactivate?.kode ?? ""}?`}
        description="Petugas baru tidak akan bisa mendaftar sebagai Pemantau memakai kode ini. Akun Pemantau yang sudah aktif sebelumnya tetap dapat masuk seperti biasa."
        confirmLabel="Ya, Nonaktifkan Kode"
        cancelLabel="Batal"
        isConfirming={isPending}
      />

      <Toast
        open={toast.open}
        variant={toast.variant}
        title={toast.title}
        description={toast.description}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      />
    </>
  );
}
