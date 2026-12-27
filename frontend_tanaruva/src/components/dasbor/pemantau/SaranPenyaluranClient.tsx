"use client";

import * as React from "react";
import { StaggerRow } from "@/components/motion/TanaruvaMotion";
import {
  Button,
  StatusBadge,
  Toast,
  type ToastVariant,
} from "@/components/ui";
import { prosesSaranPenyaluranAction } from "@/lib/actions/pemantau-actions";

export interface SaranPenyaluranRow {
  id: string;
  komoditas: string;
  kecamatanAsal: string;
  kecamatanTujuan: string;
  surplusAsalTon: number;
  defisitTujuanTon: number;
  saranAlokasiTon: number;
  jarakKm: number;
  prioritas: string;
  status: string;
  catatanArahan: string;
}

export function SaranPenyaluranClient({
  initialItems,
}: {
  initialItems: SaranPenyaluranRow[];
}) {
  const [items, setItems] = React.useState<SaranPenyaluranRow[]>(initialItems);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  const handleAction = (
    item: SaranPenyaluranRow,
    nextStatus: "disetujui" | "dicatat" | "selesai"
  ) => {
    setBusyId(item.id);
    startTransition(async () => {
      const res = await prosesSaranPenyaluranAction({
        id: item.id,
        status: nextStatus,
      });

      if (res.status === "success") {
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id ? { ...row, status: nextStatus } : row
          )
        );
      }

      setToast({
        open: true,
        variant: res.status === "error" ? "error" : "success",
        title: res.title ?? "",
        description: res.message ?? "",
      });
      setBusyId(null);
    });
  };

  return (
    <>
      <section className="rounded-[24px] bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">
            Saran Penyaluran Surplus Antarwilayah
          </h2>
          <span className="text-xs font-medium text-ink-muted">
            Arahan kebijakan DTPHP, bukan perintah pengiriman otomatis
          </span>
        </div>

        {items.length === 0 ? (
          <div className="mt-4 rounded-[16px] bg-surface-soft p-6 text-center">
            <p className="text-sm font-bold text-ink">
              Tidak Ada Usulan Penyaluran Surplus Saat Ini
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Neraca pangan antar kecamatan berada dalam kondisi seimbang.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-2.5">
            {items.map((sp, idx) => {
              const judul = `${sp.komoditas}: ${sp.kecamatanAsal} +${sp.surplusAsalTon} t -> ${sp.kecamatanTujuan} ${sp.defisitTujuanTon} t`;
              const meta = `Saran alokasi ${sp.saranAlokasiTon} ton, ${sp.jarakKm} km`;
              const nextStatus: "disetujui" | "selesai" | null =
                sp.status === "usulan" || sp.status === "dicatat"
                  ? "disetujui"
                  : sp.status === "disetujui"
                  ? "selesai"
                  : null;

              return (
                <StaggerRow
                  key={sp.id}
                  index={idx}
                  baseDelay={0.18}
                  className="grid grid-cols-1 items-center gap-2.5 rounded-[14px] bg-surface-soft px-4 py-3.5 md:grid-cols-[270px_1fr_160px] md:gap-4"
                >
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-bold text-ink"
                      title={judul}
                    >
                      {judul}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      Status:{" "}
                      <strong className="text-ink capitalize">{sp.status}</strong>
                    </p>
                  </div>
                  <p className="truncate text-sm text-ink-muted tabular-nums">
                    {meta}
                  </p>
                  <div className="flex md:justify-end">
                    {nextStatus ? (
                      <Button
                        type="button"
                        variant={
                          nextStatus === "disetujui" ? "secondary" : "primary"
                        }
                        size="sm"
                        isLoading={isPending && busyId === sp.id}
                        loadingLabel="Simpan..."
                        onClick={() => handleAction(sp, nextStatus)}
                      >
                        {nextStatus === "disetujui"
                          ? "Setujui Saran"
                          : "Tandai Selesai"}
                      </Button>
                    ) : (
                      <StatusBadge tone="aman" fixedWidth>
                        Selesai
                      </StatusBadge>
                    )}
                  </div>
                </StaggerRow>
              );
            })}
          </div>
        )}
      </section>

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
