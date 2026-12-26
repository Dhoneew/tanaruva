"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  EXPO,
  RiseTitle,
  StaggerRow,
} from "@/components/motion/TanaruvaMotion";
import {
  Button,
  IconKebutuhanPratanam,
  StatusBadge,
  TanaruvaSelect,
  Toast,
  buttonVariants,
} from "@/components/ui";
import {
  batalkanKesepakatanMitraAction,
  type DasborActionState,
} from "@/lib/dasbor-actions";
import { formatAngkaId, formatRupiah } from "@/lib/mock-data";

interface KesepakatanItem {
  id: string;
  komoditas: string;
  petani: string;
  kecamatan: string;
  volumeTon: number;
  hargaPerKg: number;
  jadwalSerahTerima: string;
  status: "Diterima" | "Menunggu Respon" | "Selesai" | "Dibatalkan";
}

const INITIAL_DEALS: KesepakatanItem[] = [
  {
    id: "ksp-01",
    komoditas: "Kentang Granola Grade A",
    petani: "Pak Slamet Widodo",
    kecamatan: "Pujon",
    volumeTon: 2.5,
    hargaPerKg: 16500,
    jadwalSerahTerima: "2 Jan 2027",
    status: "Diterima",
  },
  {
    id: "ksp-02",
    komoditas: "Kubis Dataran Tinggi Grade A",
    petani: "Gapoktan Tani Maju",
    kecamatan: "Pujon",
    volumeTon: 14.0,
    hargaPerKg: 13094,
    jadwalSerahTerima: "18 Feb 2027",
    status: "Menunggu Respon",
  },
  {
    id: "ksp-03",
    komoditas: "Bawang Merah Bauji",
    petani: "Kelompok Tani Dau",
    kecamatan: "Dau",
    volumeTon: 1.8,
    hargaPerKg: 26400,
    jadwalSerahTerima: "19 Des 2026",
    status: "Selesai",
  },
];

const INITIAL_FORM_STATE: DasborActionState = { status: "idle" };

export function KesepakatanMitraClient() {
  const [deals, setDeals] = React.useState<KesepakatanItem[]>(INITIAL_DEALS);
  const [emptyPreview, setEmptyPreview] = React.useState(false);
  const [cancelTarget, setCancelTarget] = React.useState<KesepakatanItem | null>(
    null
  );
  const [state, formAction, isPending] = React.useActionState(
    batalkanKesepakatanMitraAction,
    INITIAL_FORM_STATE
  );
  const [lastState, setLastState] =
    React.useState<DasborActionState>(INITIAL_FORM_STATE);
  const [toastOpen, setToastOpen] = React.useState(false);

  if (state !== lastState && state.status !== "idle") {
    setLastState(state);
    setToastOpen(true);
    if (state.status === "success" && cancelTarget) {
      setDeals((prev) =>
        prev.map((d) =>
          d.id === cancelTarget.id ? { ...d, status: "Dibatalkan" } : d
        )
      );
      setCancelTarget(null);
    }
  }

  const visibleDeals = emptyPreview ? [] : deals;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <RiseTitle
            text="Pelacakan Kesepakatan & Pembatalan Beralasan"
            as="h1"
            className="font-display text-2xl font-bold text-ink sm:text-[30px]"
          />
          <p className="mt-1 text-sm text-ink-muted">
            Pantau status serah terima dengan petani. Setiap pembatalan wajib
            mencantumkan alasan terstruktur.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={() => setEmptyPreview((prev) => !prev)}
        >
          {emptyPreview ? "Tampilkan Kesepakatan" : "Pratinjau Empty State"}
        </Button>
      </div>

      {visibleDeals.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[24px] bg-surface p-8 shadow-card">
          <IconKebutuhanPratanam size={48} />
          <StatusBadge tone="aman" size="sm">
            EMPTY STATE · MITRA SERAP
          </StatusBadge>
          <h2 className="font-display text-xl font-bold text-ink">
            Belum Ada Kesepakatan Aktif
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Pasang kebutuhan pratanam agar petani di Kabupaten Malang dapat
            menyesuaikan jadwal tanam dengan target serapan usaha Anda.
          </p>
          <Link
            href="/dasbor/mitra/kebutuhan"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            Pasang Kebutuhan Pratanam
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[24px] bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="bg-forest text-xs font-bold tracking-wider text-ink-on-dark uppercase">
                  <th className="w-[240px] px-6 py-4">Komoditas &amp; Petani</th>
                  <th className="w-[150px] px-4 py-4">Volume &amp; Harga</th>
                  <th className="w-[160px] px-4 py-4">Jadwal Serah Terima</th>
                  <th className="w-[160px] px-4 py-4">Status</th>
                  <th className="w-[170px] px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleDeals.map((deal, idx) => (
                  <StaggerRow
                    as="tr"
                    key={deal.id}
                    index={idx}
                    baseDelay={0.08}
                    className={idx % 2 === 0 ? "bg-surface" : "bg-surface-row"}
                  >
                    <td className="px-6 py-4">
                      <p className="truncate text-sm font-bold text-ink">
                        {deal.komoditas}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {deal.petani} · Kec. {deal.kecamatan}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-ink tabular-nums">
                      {formatAngkaId(deal.volumeTon, 1)} ton
                      <span className="block text-xs font-normal text-ink-muted">
                        {formatRupiah(deal.hargaPerKg)}/kg
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-ink-muted tabular-nums">
                      {deal.jadwalSerahTerima}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge
                        tone={
                          deal.status === "Diterima"
                            ? "aman"
                            : deal.status === "Menunggu Respon"
                            ? "waspada"
                            : deal.status === "Dibatalkan"
                            ? "penuh"
                            : "netral"
                        }
                        fixedWidth
                      >
                        {deal.status}
                      </StatusBadge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {deal.status === "Diterima" ||
                      deal.status === "Menunggu Respon" ? (
                        <Button
                          variant="destructive-outline"
                          size="sm"
                          onClick={() => setCancelTarget(deal)}
                        >
                          Batalkan Beralasan
                        </Button>
                      ) : (
                        <span className="text-xs text-ink-muted">Arsip</span>
                      )}
                    </td>
                  </StaggerRow>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Overlay 10 · Pembatalan Kesepakatan Beralasan Wajib */}
      <AnimatePresence>
        {cancelTarget ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
            onClick={() => setCancelTarget(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Pembatalan Kesepakatan Beralasan"
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[540px] rounded-[24px] bg-surface p-7 shadow-modal"
            >
              <StatusBadge tone="penuh" size="sm">
                Pembatalan Beralasan Wajib
              </StatusBadge>
              <h2 className="mt-3 font-display text-xl font-bold text-ink">
                Batalkan Kesepakatan {cancelTarget.komoditas}?
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Petani: {cancelTarget.petani} ({formatAngkaId(cancelTarget.volumeTon, 1)}{" "}
                ton). Pilih alasan terstruktur agar stok petani tidak terkunci.
              </p>

              <form action={formAction} noValidate className="mt-5 flex flex-col gap-4">
                <input
                  type="hidden"
                  name="kesepakatanId"
                  value={cancelTarget.id}
                />

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="batal-alasan" className="text-xs font-bold text-ink">
                    Kategori Alasan Pembatalan
                  </label>
                  <TanaruvaSelect
                    id="batal-alasan"
                    name="alasan"
                    ariaLabel="Kategori Alasan Pembatalan"
                    defaultValue="kendala_armada_logistik"
                    options={[
                      {
                        value: "kendala_armada_logistik",
                        label: "Kendala Armada / Jadwal Pengangkutan",
                      },
                      {
                        value: "perubahan_volume_lapangan",
                        label: "Perubahan Volume Lapangan",
                      },
                      {
                        value: "gagal_panen_cuaca",
                        label: "Faktor Cuaca / Kualitas Panen",
                      },
                      {
                        value: "kesepakatan_jadwal_ulang",
                        label: "Kesepakatan Jadwal Ulang Bersama Petani",
                      },
                      { value: "lainnya", label: "Alasan Lainnya" },
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="batal-ket" className="text-xs font-bold text-ink">
                    Penjelasan Singkat (minimal 10 karakter)
                  </label>
                  <textarea
                    id="batal-ket"
                    name="penjelasanSingkat"
                    rows={3}
                    placeholder="Contoh: Jadwal truk pendingin bergeser dan telah disepakati bersama petani."
                    className="rounded-[14px] bg-surface-soft p-3.5 text-sm text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                  />
                  {state.fieldErrors?.penjelasanSingkat ? (
                    <p className="text-xs font-semibold text-penuh-text">
                      {state.fieldErrors.penjelasanSingkat}
                    </p>
                  ) : null}
                </div>

                <div className="mt-2 flex flex-wrap justify-end gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setCancelTarget(null)}
                  >
                    Kembali
                  </Button>
                  <Button
                    type="submit"
                    variant="destructive"
                    isLoading={isPending}
                    loadingLabel="Memproses..."
                  >
                    Konfirmasi Pembatalan
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Toast
        open={toastOpen}
        variant={state.status === "error" ? "error" : "success"}
        title={state.title ?? ""}
        description={state.message ?? ""}
        onClose={() => setToastOpen(false)}
      />
    </div>
  );
}
