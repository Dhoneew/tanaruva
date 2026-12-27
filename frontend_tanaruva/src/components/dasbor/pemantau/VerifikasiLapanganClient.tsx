"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Button,
  IconVerifikasiLapangan,
  StatusBadge,
  Toast,
  buttonVariants,
  type ToastVariant,
} from "@/components/ui";
import { prosesVerifikasiLapanganAction } from "@/lib/actions/pemantau-actions";

export interface LaporanVerifikasi {
  id: string;
  tipe: "lahan" | "rencana-tanam" | "laporan-hama" | "mitra";
  jenis: "Laporan Lahan" | "Laporan Hama" | "Rencana Tanam" | "Akun Mitra Serap";
  pengirim: string;
  kecamatan: string;
  ringkasan: string;
  dampakKuota: string;
  prioritas: "Tinggi" | "Normal";
  waktu: string;
  fotoUrl?: string;
}

export function VerifikasiLapanganClient({
  initialQueue = [],
}: {
  initialQueue?: LaporanVerifikasi[];
}) {
  const [queue, setQueue] = React.useState<LaporanVerifikasi[]>(initialQueue);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialQueue[0]?.id ?? null
  );
  const [catatan, setCatatan] = React.useState("");
  const [isPending, startTransition] = React.useTransition();
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  const selected =
    queue.find((item) => item.id === selectedId) ?? queue[0] ?? null;

  const handleDecision = (keputusan: "setujui" | "revisi" | "tolak") => {
    if (!selected) return;
    const current = selected;
    startTransition(async () => {
      const res = await prosesVerifikasiLapanganAction({
        laporanId: current.id,
        tipe: current.tipe,
        keputusan,
        catatanPpl: catatan,
      });

      if (res.status === "error") {
        setToast({
          open: true,
          variant: "error",
          title: res.title ?? "Gagal Memproses",
          description: res.message ?? "",
        });
        return;
      }

      const remaining = queue.filter((q) => q.id !== current.id);
      setQueue(remaining);
      setSelectedId(remaining[0]?.id ?? null);
      setCatatan("");
      setToast({
        open: true,
        variant: "success",
        title: res.title ?? "Verifikasi Selesai",
        description: res.message ?? "",
      });
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
            Verifikasi Lapangan PPL, Hama &amp; Mitra
          </h1>
          <p className="mt-1 text-sm text-ink-muted tabular-nums">
            Setiap keputusan langsung menyinkronkan data lahan, kuota wilayah,
            tindak lanjut hama, dan verifikasi Mitra Serap di sistem Tanaruva.
          </p>
        </div>
      </div>

      {queue.length === 0 ? (
        <section className="flex max-w-xl flex-col items-start gap-4 rounded-[24px] bg-surface p-8 shadow-card">
          <IconVerifikasiLapangan size={48} />
          <StatusBadge tone="aman" size="sm">
            ANTREAN BERSIH · PEMANTAU PPL
          </StatusBadge>
          <h2 className="font-display text-2xl font-bold text-ink">
            Semua Laporan Sudah Diverifikasi
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Tidak ada antrean laporan lahan, rencana tanam, foto daun, atau
            akun mitra yang menunggu di 33 kecamatan.
          </p>
          <Link
            href="/dasbor/pemantau/peta"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Pantau Peta Pangan
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kiri: Daftar Antrean */}
          <section className="flex flex-col gap-3 rounded-[24px] bg-surface p-6 shadow-card lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                Antrean Menunggu Tinjauan
              </h2>
              <StatusBadge tone="waspada" size="sm">
                {queue.length} laporan aktif
              </StatusBadge>
            </div>

            {queue.map((item) => {
              const active = selected?.id === item.id;
              return (
                <button
                  key={`${item.tipe}-${item.id}`}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={[
                    "flex flex-col gap-2 rounded-[16px] p-4 text-left transition-all cursor-pointer",
                    active
                      ? "bg-aman-soft ring-2 ring-ink"
                      : "bg-surface-soft hover:bg-surface-sage",
                  ].join(" ")}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        tone={
                          item.prioritas === "Tinggi"
                            ? "penuh"
                            : item.tipe === "mitra"
                            ? "waspada"
                            : "aman"
                        }
                        size="sm"
                      >
                        {item.jenis}
                      </StatusBadge>
                      <span className="text-xs font-bold text-ink">
                        {item.kecamatan}
                      </span>
                    </div>
                    <span className="text-xs text-ink-muted">{item.waktu}</span>
                  </div>

                  <p className="text-sm font-bold text-ink">{item.ringkasan}</p>
                  <p className="text-xs text-ink-muted">{item.pengirim}</p>
                  <p className="text-xs font-semibold text-forest tabular-nums">
                    {item.dampakKuota}
                  </p>
                </button>
              );
            })}
          </section>

          {/* Kanan: Panel Keputusan Verifikasi */}
          {selected ? (
            <aside className="flex flex-col gap-4 rounded-[24px] bg-surface p-6 shadow-card lg:col-span-5">
              <StatusBadge tone="aman" size="sm" className="w-fit">
                Keputusan Petugas PPL
              </StatusBadge>
              <h2 className="font-display text-xl font-bold text-ink">
                {selected.ringkasan}
              </h2>

              {selected.fotoUrl ? (
                <div className="relative h-44 w-full overflow-hidden rounded-[16px] bg-surface-soft">
                  <Image
                    src={selected.fotoUrl}
                    alt={`Foto laporan hama ${selected.ringkasan}`}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover"
                  />
                </div>
              ) : null}

              <div className="flex flex-col gap-1.5 rounded-[14px] bg-surface-soft p-4 text-xs">
                <p className="font-bold text-ink">{selected.pengirim}</p>
                <p className="text-ink-muted">Wilayah: {selected.kecamatan}</p>
                <p className="font-semibold text-forest tabular-nums">
                  {selected.dampakKuota}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="ppl-catatan"
                  className="text-xs font-bold text-ink"
                >
                  Catatan PPL (wajib min. 10 karakter bila revisi/tolak)
                </label>
                <textarea
                  id="ppl-catatan"
                  rows={3}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Contoh: Koordinat petak dan kondisi tanaman telah diverifikasi lapangan."
                  className="rounded-[14px] bg-surface-soft p-3.5 text-sm text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  isLoading={isPending}
                  onClick={() => handleDecision("setujui")}
                >
                  {selected.tipe === "mitra"
                    ? "Verifikasi Akun Mitra Serap"
                    : selected.tipe === "laporan-hama"
                    ? "Catat & Konfirmasi Tindak Lanjut PPL"
                    : "Setujui & Perbarui Peta Pangan"}
                </Button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="secondary"
                    size="md"
                    disabled={isPending}
                    onClick={() => handleDecision("revisi")}
                  >
                    Minta Revisi
                  </Button>
                  <Button
                    variant="destructive-outline"
                    size="md"
                    disabled={isPending}
                    onClick={() => handleDecision("tolak")}
                  >
                    Tolak Laporan
                  </Button>
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      )}

      <Toast
        open={toast.open}
        variant={toast.variant}
        title={toast.title}
        description={toast.description}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
