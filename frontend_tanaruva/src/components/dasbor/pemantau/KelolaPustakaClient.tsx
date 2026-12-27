"use client";

import * as React from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  EXPO,
  RiseTitle,
  StaggerRow,
} from "@/components/motion/TanaruvaMotion";
import { Button, StatusBadge, TanaruvaSelect, Toast } from "@/components/ui";
import {
  simpanPanduanPustakaAction,
  terbitkanPanduanPustakaAction,
} from "@/lib/actions/pemantau-actions";
import type { DasborActionState } from "@/lib/actions/shared";
import { PANDUAN_PUSTAKA_TANI } from "@/lib/public-data";

export interface PanduanRow {
  id: string;
  slug?: string;
  judul: string;
  kategori: string;
  komoditas: string;
  ringkasan: string;
  status: "Terbit" | "Draf";
}

const INITIAL_ROWS: PanduanRow[] = [
  ...PANDUAN_PUSTAKA_TANI.slice(0, 4).map((p, idx) => ({
    id: `ps-${idx + 1}`,
    judul: p.judul,
    kategori: p.kategori,
    komoditas: p.komoditas,
    ringkasan: p.ringkasan,
    status: "Terbit" as const,
  })),
  {
    id: "ps-5",
    judul: "Sanitasi Bedengan Tomat Dataran Tinggi Musim Hujan",
    kategori: "Persiapan Lahan",
    komoditas: "Tomat Rotasi",
    ringkasan:
      "Langkah drainase dan pengapuran dolomit untuk menekan layu bakteri.",
    status: "Draf",
  },
];

const INITIAL_STATE: DasborActionState = { status: "idle" };

export function KelolaPustakaClient({
  initialRows,
}: {
  initialRows?: PanduanRow[];
}) {
  const [rows, setRows] = React.useState<PanduanRow[]>(
    initialRows && initialRows.length > 0 ? initialRows : INITIAL_ROWS
  );
  const [, startPublish] = React.useTransition();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<PanduanRow | null>(null);
  const [state, formAction, isPending] = React.useActionState(
    simpanPanduanPustakaAction,
    INITIAL_STATE
  );
  const [lastState, setLastState] =
    React.useState<DasborActionState>(INITIAL_STATE);
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: "success" | "error";
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  if (state !== lastState && state.status !== "idle") {
    setLastState(state);
    setToast({
      open: true,
      variant: state.status === "error" ? "error" : "success",
      title: state.title ?? "",
      description: state.message ?? "",
    });
    if (state.status === "success" && state.data) {
      const nextRow: PanduanRow = {
        id: editing?.id ?? String(state.data.id),
        slug: state.data.slug ? String(state.data.slug) : editing?.slug,
        judul: String(state.data.judul),
        kategori: String(state.data.kategori),
        komoditas: String(state.data.komoditas),
        ringkasan: String(state.data.ringkasan),
        status: "Terbit",
      };
      setRows((prev) =>
        editing
          ? prev.map((r) => (r.id === editing.id ? nextRow : r))
          : [nextRow, ...prev]
      );
      setModalOpen(false);
      setEditing(null);
    }
  }

  const handleToggleTerbit = (row: PanduanRow) => {
    startPublish(async () => {
      if (row.slug) {
        const res = await terbitkanPanduanPustakaAction(row.slug);
        if (res.status === "error") {
          setToast({
            open: true,
            variant: "error",
            title: res.title ?? "Gagal Menerbitkan",
            description: res.message ?? "",
          });
          return;
        }
      }
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, status: "Terbit" } : r))
      );
      setToast({
        open: true,
        variant: "success",
        title: "Panduan Resmi Diterbitkan",
        description: `“${row.judul}” kini tampil langsung pada halaman publik Pustaka Tani.`,
      });
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1 CTA Primer Solid #11120D: + Tambah Panduan Baru; aksi baris tabel = outline */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <RiseTitle
            text="Kelola Konten Pustaka Tani"
            as="h1"
            className="font-display text-2xl font-bold text-ink sm:text-[30px]"
          />
          <p className="mt-1 text-sm text-ink-muted">
            Susun, perbarui, dan terbitkan panduan budidaya web khusus Petani
            Kabupaten Malang.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          + Tambah Panduan Baru
        </Button>
      </div>

      {/* Tabel Panduan Lurus Vertikal */}
      <div className="overflow-hidden rounded-[24px] bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="bg-forest text-xs font-bold tracking-wider text-ink-on-dark uppercase">
                <th className="w-[320px] px-6 py-4">Judul Panduan</th>
                <th className="w-[160px] px-4 py-4">Kategori</th>
                <th className="w-[170px] px-4 py-4">Komoditas</th>
                <th className="w-[120px] px-4 py-4">Status</th>
                <th className="w-[180px] px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <StaggerRow
                  as="tr"
                  key={row.id}
                  index={idx}
                  baseDelay={0.08}
                  className={idx % 2 === 0 ? "bg-surface" : "bg-surface-row"}
                >
                  <td className="px-6 py-4">
                    <p
                      className="line-clamp-2 text-sm font-bold text-ink"
                      title={row.judul}
                    >
                      {row.judul}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-sm text-ink-muted">
                    {row.kategori}
                  </td>
                  <td className="px-4 py-4 text-sm text-ink">{row.komoditas}</td>
                  <td className="px-4 py-4">
                    <StatusBadge
                      tone={row.status === "Terbit" ? "aman" : "waspada"}
                      size="sm"
                    >
                      {row.status}
                    </StatusBadge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setEditing(row);
                          setModalOpen(true);
                        }}
                      >
                        Ubah
                      </Button>
                      {row.status === "Draf" ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleToggleTerbit(row)}
                        >
                          Terbitkan
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </StaggerRow>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Ubah Panduan Pustaka Tani (Overlay 04 FigCraft) */}
      <AnimatePresence>
        {modalOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Form Panduan Pustaka Tani"
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-[600px] overflow-y-auto rounded-[24px] bg-surface p-7 shadow-modal"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <StatusBadge tone="aman" size="sm">
                    Pustaka Tani DTPHP
                  </StatusBadge>
                  <h2 className="mt-2 font-display text-xl font-bold text-ink">
                    {editing ? "Ubah Panduan Pustaka Tani" : "Tambah Panduan Baru"}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Tutup modal panduan"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-ink text-ink hover:bg-surface-soft cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <form
                key={editing?.id ?? "new-guide"}
                action={formAction}
                noValidate
                className="mt-5 flex flex-col gap-4"
              >
                {editing?.slug ? (
                  <input type="hidden" name="editingSlug" value={editing.slug} />
                ) : null}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pt-judul" className="text-xs font-bold text-ink">
                    Judul Panduan
                  </label>
                  <input
                    id="pt-judul"
                    name="judul"
                    type="text"
                    defaultValue={editing?.judul ?? ""}
                    placeholder="Contoh: Rotasi Kubis Dataran Tinggi Pujon"
                    className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
                  />
                  {state.fieldErrors?.judul ? (
                    <p className="text-xs font-semibold text-penuh-text">
                      {state.fieldErrors.judul}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="pt-kat" className="text-xs font-bold text-ink">
                      Kategori
                    </label>
                    <TanaruvaSelect
                      key={`pt-kat-${editing?.id ?? "new"}`}
                      id="pt-kat"
                      name="kategori"
                      ariaLabel="Kategori"
                      defaultValue={editing?.kategori ?? "Budidaya"}
                      options={[
                        { value: "Budidaya", label: "Budidaya" },
                        { value: "Pemilihan Bibit", label: "Pemilihan Bibit" },
                        { value: "Persiapan Lahan", label: "Persiapan Lahan" },
                        { value: "Pemupukan", label: "Pemupukan" },
                        { value: "Pascapanen", label: "Pascapanen" },
                        { value: "Penyimpanan", label: "Penyimpanan" },
                        { value: "Pengolahan Hasil", label: "Pengolahan Hasil" },
                      ]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="pt-kom" className="text-xs font-bold text-ink">
                      Komoditas
                    </label>
                    <input
                      id="pt-kom"
                      name="komoditas"
                      type="text"
                      defaultValue={editing?.komoditas ?? "Kubis Dataran Tinggi"}
                      className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pt-ringkas" className="text-xs font-bold text-ink">
                    Ringkasan Singkat
                  </label>
                  <input
                    id="pt-ringkas"
                    name="ringkasan"
                    type="text"
                    defaultValue={editing?.ringkasan ?? ""}
                    placeholder="Atur bedengan, jarak tanam, dan panen tepat waktu."
                    className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
                  />
                  {state.fieldErrors?.ringkasan ? (
                    <p className="text-xs font-semibold text-penuh-text">
                      {state.fieldErrors.ringkasan}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="pt-isi" className="text-xs font-bold text-ink">
                    Langkah Praktis Budidaya (tampil langsung di web)
                  </label>
                  <textarea
                    id="pt-isi"
                    name="isiUtama"
                    rows={4}
                    defaultValue="1. Buat bedengan tinggi 30 cm dengan saluran air lancar.\n2. Berikan pupuk kandang matang sebelum tanam dan pantau daun setiap 3 hari."
                    className="rounded-[14px] bg-surface-soft p-3.5 text-sm text-ink focus:outline-2 focus:outline-forest"
                  />
                  {state.fieldErrors?.isiUtama ? (
                    <p className="text-xs font-semibold text-penuh-text">
                      {state.fieldErrors.isiUtama}
                    </p>
                  ) : null}
                </div>

                <div className="mt-2 flex flex-wrap justify-end gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setModalOpen(false)}
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={isPending}
                    loadingLabel="Menyimpan..."
                  >
                    {editing ? "Simpan Perubahan" : "Simpan Panduan"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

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
