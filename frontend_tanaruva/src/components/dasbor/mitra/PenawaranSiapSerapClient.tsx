"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { EXPO, StaggerRow } from "@/components/motion/TanaruvaMotion";
import {
  Button,
  StatusBadge,
  Toast,
  type StatusBadgeTone,
} from "@/components/ui";
import { ajukanTawaranMitraAction } from "@/lib/actions/mitra-actions";
import type { DasborActionState } from "@/lib/actions/shared";
import { formatAngkaId, formatRupiah } from "@/lib/domain";

export interface PanenSiapSerapRow {
  id: string;
  komoditas: string;
  grade: "A" | "B" | "C";
  petaniNama: string;
  kecamatan: string;
  sisaStokTon: number;
  hargaPerKg: number;
  tanggalPanen: string;
  status: string;
}

const INITIAL_STATE: DasborActionState = { status: "idle" };
const EMPTY_SUBSCRIBE = () => () => {};

export function PenawaranSiapSerapClient({
  items,
  isVerified = true,
}: {
  items: PanenSiapSerapRow[];
  isVerified?: boolean;
}) {
  const [selectedLot, setSelectedLot] =
    React.useState<PanenSiapSerapRow | null>(null);
  const [state, formAction, isPending] = React.useActionState(
    ajukanTawaranMitraAction,
    INITIAL_STATE
  );
  const [lastState, setLastState] =
    React.useState<DasborActionState>(INITIAL_STATE);
  const [toastOpen, setToastOpen] = React.useState(false);
  const isClient = React.useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

  if (state !== lastState && state.status !== "idle") {
    setLastState(state);
    setToastOpen(true);
    if (state.status === "success") {
      setSelectedLot(null);
    }
  }

  return (
    <>
      <section className="rounded-[24px] bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">
            Penawaran Panen Siap Serap
          </h2>
          <Link
            href="/dasbor/mitra/kesepakatan"
            className="text-xs font-bold text-forest hover:underline"
          >
            Kelola semua tawaran
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="mt-4 rounded-[16px] bg-surface-soft p-6 text-center">
            <p className="text-sm font-bold text-ink">
              Belum Ada Lot Panen Tersedia Saat Ini
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Pasang Kebutuhan Pratanam agar petani dapat mempublikasikan jadwal
              panen yang cocok dengan usaha Anda.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-2.5">
            {items.map((lot, idx) => {
              const tone: StatusBadgeTone =
                lot.status === "sebagian_terserap" ? "waspada" : "lime";

              return (
                <StaggerRow
                  key={lot.id}
                  index={idx}
                  baseDelay={0.18}
                  className="grid grid-cols-1 items-center gap-2.5 rounded-[14px] bg-surface-soft px-4 py-3.5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_auto] md:gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink">
                        {lot.komoditas} Grade {lot.grade}
                      </p>
                      <span className="md:hidden">
                        <StatusBadge tone={tone} size="sm">
                          {lot.status === "sebagian_terserap"
                            ? "Sebagian Terserap"
                            : "Siap Ditawar"}
                        </StatusBadge>
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {lot.petaniNama} · Kec. {lot.kecamatan}
                    </p>
                  </div>
                  <div className="min-w-0 tabular-nums">
                    <p className="truncate text-sm font-semibold text-ink">
                      {formatAngkaId(lot.sisaStokTon, 1)} ton ·{" "}
                      {formatRupiah(lot.hargaPerKg)}/kg
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      Estimasi panen {String(lot.tanggalPanen).slice(0, 10)}
                    </p>
                  </div>
                  <div className="flex shrink-0 md:justify-end">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={!isVerified || lot.sisaStokTon <= 0}
                      title={
                        !isVerified
                          ? "Tersedia setelah akun Mitra Serap disetujui Pemantau DTPHP"
                          : undefined
                      }
                      onClick={() => setSelectedLot(lot)}
                    >
                      Ajukan Tawaran
                    </Button>
                  </div>
                </StaggerRow>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Ajukan Tawaran Pembelian ke Panen Petani (Portal penuh di atas navbar/sidebar) */}
      {isClient
        ? createPortal(
            <AnimatePresence>
              {selectedLot ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[1px]"
                  onClick={() => setSelectedLot(null)}
                >
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Ajukan Tawaran Pembelian"
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.24, ease: EXPO }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[520px] rounded-[24px] bg-surface p-7 shadow-modal"
                  >
                    <StatusBadge tone="aman" size="sm">
                      Tawaran Pembelian Langsung
                    </StatusBadge>
                    <h2 className="mt-3 font-display text-xl font-bold text-ink">
                      {selectedLot.komoditas} Grade {selectedLot.grade}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      Petani: {selectedLot.petaniNama} (Kec.{" "}
                      {selectedLot.kecamatan}) · Sisa stok tersedia{" "}
                      <strong className="text-ink">
                        {formatAngkaId(selectedLot.sisaStokTon, 1)} ton
                      </strong>
                      .
                    </p>

                    <form
                      key={selectedLot.id}
                      action={formAction}
                      noValidate
                      className="mt-5 flex flex-col gap-4"
                    >
                      <input
                        type="hidden"
                        name="panenId"
                        value={selectedLot.id}
                      />

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="tawar-vol"
                            className="text-xs font-bold text-ink"
                          >
                            Volume Tawaran (ton)
                          </label>
                          <input
                            id="tawar-vol"
                            name="volumeTawaranTon"
                            type="number"
                            step="0.1"
                            min="0.1"
                            max={selectedLot.sisaStokTon}
                            defaultValue={Math.min(1, selectedLot.sisaStokTon)}
                            className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-semibold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                          />
                          {state.fieldErrors?.volumeTawaranTon ? (
                            <p className="text-xs font-semibold text-penuh-text">
                              {state.fieldErrors.volumeTawaranTon}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="tawar-harga"
                            className="text-xs font-bold text-ink"
                          >
                            Harga Tawaran (Rp/kg)
                          </label>
                          <input
                            id="tawar-harga"
                            name="hargaTawaranPerKg"
                            type="number"
                            step="100"
                            min="500"
                            defaultValue={selectedLot.hargaPerKg}
                            className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-semibold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                          />
                          {state.fieldErrors?.hargaTawaranPerKg ? (
                            <p className="text-xs font-semibold text-penuh-text">
                              {state.fieldErrors.hargaTawaranPerKg}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="tawar-catatan"
                          className="text-xs font-bold text-ink"
                        >
                          Catatan Pengambilan / Jadwal Jemput
                        </label>
                        <textarea
                          id="tawar-catatan"
                          name="catatanPengiriman"
                          rows={3}
                          placeholder="Contoh: Pengambilan langsung di kebun pagi hari dengan timbangan terbuka."
                          className="rounded-[14px] bg-surface-soft p-3.5 text-sm text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                        />
                      </div>

                      <div className="mt-1 flex flex-wrap justify-end gap-3">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => setSelectedLot(null)}
                        >
                          Batal
                        </Button>
                        <Button
                          type="submit"
                          variant="primary"
                          isLoading={isPending}
                          loadingLabel="Mengirim tawaran..."
                        >
                          Kirim Tawaran ke Petani
                        </Button>
                      </div>
                    </form>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}

      <Toast
        open={toastOpen}
        variant={state.status === "error" ? "error" : "success"}
        title={state.title ?? ""}
        description={state.message ?? ""}
        onClose={() => setToastOpen(false)}
      />
    </>
  );
}
