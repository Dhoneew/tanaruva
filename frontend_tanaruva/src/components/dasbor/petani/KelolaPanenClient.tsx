"use client";

import * as React from "react";
import {
  Button,
  ConfirmationModal,
  StatusBadge,
  TanaruvaSelect,
  Toast,
  type ToastVariant,
} from "@/components/ui";
import {
  batalkanPenawaranAction,
  catatPenawaranPanenAction,
  responTawaranMitraAction,
} from "@/lib/actions/petani-actions";
import type { DasborActionState } from "@/lib/actions/shared";
import { formatAngkaId, formatRupiah } from "@/lib/domain";

export interface PenawaranItem {
  id: string;
  komoditas: string;
  grade: "A" | "B" | "C";
  volumeTon: number;
  hargaPerKg: number;
  tanggalPanen: string;
  jumlahTawaranMitra: number;
  status: "Aktif" | "Dibatalkan";
}

export interface TawaranMitraMasuk {
  id: string;
  mitra: string;
  mitraWhatsapp?: string;
  komoditas: string;
  grade: "A" | "B";
  volumeTon: number;
  hargaPerKg: number;
  jadwalJemput: string;
  status: "Menunggu Respon" | "Diterima" | "Ditolak";
}

const INITIAL_FORM_STATE: DasborActionState = { status: "idle" };

export function KelolaPanenClient({
  initialPenawaran = [],
  initialTawaranMasuk = [],
}: {
  initialPenawaran?: PenawaranItem[];
  initialTawaranMasuk?: TawaranMitraMasuk[];
}) {
  const [penawaranList, setPenawaranList] =
    React.useState<PenawaranItem[]>(initialPenawaran);
  const [tawaranMasuk, setTawaranMasuk] =
    React.useState<TawaranMitraMasuk[]>(initialTawaranMasuk);
  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const [komoditasInput, setKomoditasInput] = React.useState(
    "Kubis Dataran Tinggi"
  );
  const [gradeInput, setGradeInput] = React.useState<"A" | "B" | "C">("A");
  const [volumeInput, setVolumeInput] = React.useState("3.5");
  const [hargaInput, setHargaInput] = React.useState("8500");
  const [tanggalInput, setTanggalInput] = React.useState("2027-02-20");
  const [cancelTarget, setCancelTarget] = React.useState<PenawaranItem | null>(
    null
  );
  const [isCancelling, startCancel] = React.useTransition();
  const [, startRespond] = React.useTransition();

  const [formState, formAction, isPublishing] = React.useActionState(
    catatPenawaranPanenAction,
    INITIAL_FORM_STATE
  );

  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  const [lastFormStateRef, setLastFormStateRef] =
    React.useState<DasborActionState>(INITIAL_FORM_STATE);

  if (formState !== lastFormStateRef && formState.status !== "idle") {
    setLastFormStateRef(formState);
    setToast({
      open: true,
      variant: formState.status === "error" ? "error" : "success",
      title: formState.title ?? "",
      description: formState.message ?? "",
    });
    if (formState.status === "success") {
      if (formState.data) {
        const nextItem: PenawaranItem = {
          id: String(formState.data.id),
          komoditas: String(formState.data.komoditas),
          grade: String(formState.data.grade) as "A" | "B" | "C",
          volumeTon: Number(formState.data.volumeTon),
          hargaPerKg: Number(formState.data.hargaPerKg),
          tanggalPanen: String(formState.data.tanggalPanen),
          jumlahTawaranMitra: 0,
          status: "Aktif",
        };
        setPenawaranList((prev) => [nextItem, ...prev]);
      }
      setShowCreateForm(false);
    }
  }

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const target = cancelTarget;
    startCancel(async () => {
      const res = await batalkanPenawaranAction(target.id);
      if (res.status === "success") {
        setPenawaranList((prev) =>
          prev.map((item) =>
            item.id === target.id ? { ...item, status: "Dibatalkan" } : item
          )
        );
      }
      setCancelTarget(null);
      setToast({
        open: true,
        variant: res.status === "error" ? "error" : "success",
        title: res.title ?? "Penawaran Dibatalkan",
        description: res.message ?? "",
      });
    });
  };

  const handleResponTawaran = (
    tawaran: TawaranMitraMasuk,
    keputusan: "Diterima" | "Ditolak"
  ) => {
    startRespond(async () => {
      const res = await responTawaranMitraAction(
        tawaran.id,
        keputusan === "Diterima" ? "terima" : "tolak"
      );

      if (res.status === "error") {
        setToast({
          open: true,
          variant: "error",
          title: res.title ?? "Gagal Memproses Tawaran",
          description: res.message ?? "",
        });
        return;
      }

      setTawaranMasuk((prev) =>
        prev.map((t) => (t.id === tawaran.id ? { ...t, status: keputusan } : t))
      );
      setToast({
        open: true,
        variant: "success",
        title:
          res.title ??
          (keputusan === "Diterima"
            ? "Tawaran Mitra Serap Diterima"
            : "Tawaran Mitra Ditolak"),
        description:
          res.message ??
          (keputusan === "Diterima"
            ? `${tawaran.mitra} (${formatAngkaId(tawaran.volumeTon, 1)} ton ${tawaran.komoditas}) resmi disetujui.`
            : `Penawaran dari ${tawaran.mitra} ditutup dan stok kembali tersedia untuk mitra lain.`),
      });
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Kelola Panen: + Catat Estimasi Panen berupa OUTLINE agar Terima Tawaran / Publikasikan menjadi 1 CTA Primer */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
            Kelola Panen &amp; Tawaran Mitra Serap
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Catat estimasi hasil panen, pisahkan mutu Grade A/B, dan tanggapi
            tawaran pembelian langsung.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={() => setShowCreateForm((prev) => !prev)}
        >
          {showCreateForm ? "Tutup Formulir" : "+ Catat Estimasi Panen"}
        </Button>
      </div>

      {/* Formulir Catat & Publikasikan Penawaran (Validasi volume <= stok tersedia) */}
      {showCreateForm ? (
        <section className="rounded-[24px] bg-surface p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-ink">
                Catat Estimasi &amp; Publikasikan Penawaran
              </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Tentukan komoditas, mutu, volume panen, dan harga acuan agar
                  tampil langsung bagi Mitra Serap Kabupaten Malang.
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-forest px-3.5 py-1.5 text-xs font-bold text-surface">
                Grade {gradeInput} ·{" "}
                {gradeInput === "A"
                  ? "Standar Grosir"
                  : gradeInput === "B"
                  ? "UMKM & Olahan"
                  : "Sortir Lokal"}
              </span>
            </div>

            <form
              action={formAction}
              noValidate
              className="mt-5 flex flex-col gap-4"
            >
              <input type="hidden" name="stokTersediaTon" value="50" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="kp-komoditas"
                    className="text-xs font-bold text-ink"
                  >
                    Komoditas Panen
                  </label>
                  <TanaruvaSelect
                    id="kp-komoditas"
                    name="komoditas"
                    ariaLabel="Komoditas Panen"
                    value={komoditasInput}
                    onChange={setKomoditasInput}
                    options={[
                      {
                        value: "Kubis Dataran Tinggi",
                        label: "Kubis Dataran Tinggi",
                      },
                      {
                        value: "Kentang Dataran Tinggi",
                        label: "Kentang Dataran Tinggi",
                      },
                      { value: "Bawang Merah", label: "Bawang Merah" },
                      { value: "Cabai Rawit", label: "Cabai Rawit" },
                      { value: "Tomat Rotasi", label: "Tomat Rotasi" },
                      { value: "Padi Sawah", label: "Padi Sawah" },
                      { value: "Jagung Pipilan", label: "Jagung Pipilan" },
                    ]}
                  />
                  {formState.fieldErrors?.komoditas ? (
                    <p className="text-xs font-semibold text-penuh-text">
                      {formState.fieldErrors.komoditas}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="kp-grade"
                    className="text-xs font-bold text-ink"
                  >
                    Mutu / Grade
                  </label>
                  <TanaruvaSelect
                    id="kp-grade"
                    name="grade"
                    ariaLabel="Mutu / Grade"
                    value={gradeInput}
                    onChange={(v) => setGradeInput(v as "A" | "B" | "C")}
                    options={[
                      { value: "A", label: "Grade A (Ritel & Grosir)" },
                      { value: "B", label: "Grade B (UMKM & Olahan)" },
                      { value: "C", label: "Grade C (Sortir Lokal)" },
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="kp-volume"
                    className="text-xs font-bold text-ink"
                  >
                    Volume Ditawarkan (ton)
                  </label>
                  <input
                    id="kp-volume"
                    name="volumeTon"
                    type="text"
                    inputMode="decimal"
                    value={volumeInput}
                    onChange={(e) => setVolumeInput(e.target.value)}
                    placeholder="Contoh: 4 atau 3,5"
                    className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                  />
                  {formState.fieldErrors?.volumeTon ? (
                    <p className="text-xs font-semibold text-penuh-text">
                      {formState.fieldErrors.volumeTon}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="kp-harga"
                    className="text-xs font-bold text-ink"
                  >
                    Harga Acuan (Rp/kg)
                  </label>
                  <input
                    id="kp-harga"
                    name="hargaPerKg"
                    type="text"
                    inputMode="numeric"
                    value={hargaInput}
                    onChange={(e) => setHargaInput(e.target.value)}
                    placeholder="Contoh: 8500 atau 8.500"
                    className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                  />
                  {formState.fieldErrors?.hargaPerKg ? (
                    <p className="text-xs font-semibold text-penuh-text">
                      {formState.fieldErrors.hargaPerKg}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="kp-tanggal"
                    className="text-xs font-bold text-ink"
                  >
                    Tanggal Estimasi Panen (min. 14 hari)
                  </label>
                  <input
                    id="kp-tanggal"
                    name="tanggalPanen"
                    type="date"
                    value={tanggalInput}
                    onChange={(e) => setTanggalInput(e.target.value)}
                    className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink tabular-nums focus:outline-2 focus:outline-forest"
                  />
                  {formState.fieldErrors?.tanggalPanen ? (
                    <p className="text-xs font-semibold text-penuh-text">
                      {formState.fieldErrors.tanggalPanen}
                    </p>
                  ) : null}
                </div>

              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowCreateForm(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isPublishing}
                  loadingLabel="Mempublikasikan..."
                >
                  Publikasikan Penawaran
                </Button>
              </div>
            </div>
          </form>
        </section>
      ) : null}

      {/* Daftar Tawaran Mitra Serap Masuk */}
      <section className="rounded-[24px] bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">
            Tawaran Masuk dari Mitra Serap
          </h2>
          <StatusBadge tone="lime" size="sm">
            {tawaranMasuk.filter((t) => t.status === "Menunggu Respon").length}{" "}
            menunggu respon
          </StatusBadge>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {tawaranMasuk.length === 0 ? (
            <div className="rounded-[16px] bg-surface-soft p-6 text-center">
              <p className="text-sm font-bold text-ink">
                Belum Ada Tawaran Pembelian Masuk
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Publikasikan estimasi panen di bawah agar Mitra Serap Malang Raya
                dapat mengajukan tawaran langsung.
              </p>
            </div>
          ) : (
            tawaranMasuk.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-[16px] bg-surface-soft p-4 lg:flex-row lg:items-center"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-bold text-surface">
                      Grade {item.grade}
                    </span>
                    <p className="text-sm font-bold text-ink">
                      {item.mitra} · {item.komoditas}
                    </p>
                  </div>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {formatAngkaId(item.volumeTon, 1)} ton ·{" "}
                    {formatRupiah(item.hargaPerKg)}/kg · {item.jadwalJemput}
                  </p>
                  {item.status === "Diterima" && item.mitraWhatsapp ? (
                    <p className="text-xs font-semibold text-forest tabular-nums">
                      WhatsApp Mitra terbuka: {item.mitraWhatsapp}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {item.status === "Menunggu Respon" ? (
                    <>
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={() => handleResponTawaran(item, "Ditolak")}
                      >
                        Tolak
                      </Button>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => handleResponTawaran(item, "Diterima")}
                      >
                        Terima Tawaran
                      </Button>
                    </>
                  ) : (
                    <StatusBadge
                      tone={item.status === "Diterima" ? "aman" : "netral"}
                      fixedWidth
                    >
                      {item.status}
                    </StatusBadge>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Daftar Penawaran Panen Aktif Milik Petani */}
      <section className="rounded-[24px] bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-ink">
          Daftar Penawaran Panen Anda
        </h2>

        <div className="mt-4 flex flex-col gap-3">
          {penawaranList.length === 0 ? (
            <div className="rounded-[16px] bg-surface-soft p-6 text-center">
              <p className="text-sm font-bold text-ink">
                Belum Ada Penawaran Panen Dipublikasikan
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Klik tombol &ldquo;+ Catat Estimasi Panen&rdquo; di kanan atas
                untuk mulai mempublikasikan stok hasil panen Anda.
              </p>
            </div>
          ) : (
            penawaranList.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 items-center gap-3 rounded-[16px] bg-surface-soft p-4 lg:grid-cols-[240px_1fr_auto]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex shrink-0 items-center rounded-full bg-forest px-2.5 py-1 text-[11px] font-bold text-surface">
                    Grade {item.grade}
                  </span>
                  <p className="truncate text-sm font-bold text-ink">
                    {item.komoditas}
                  </p>
                </div>

                <p className="text-xs text-ink-muted tabular-nums sm:text-sm">
                  {formatAngkaId(item.volumeTon, 1)} ton ·{" "}
                  {formatRupiah(item.hargaPerKg)}/kg · Panen {item.tanggalPanen}{" "}
                  · {item.jumlahTawaranMitra} tawaran masuk
                </p>

                <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                  <StatusBadge
                    tone={item.status === "Aktif" ? "aman" : "netral"}
                    fixedWidth
                  >
                    {item.status}
                  </StatusBadge>
                  {item.status === "Aktif" ? (
                    <Button
                      variant="destructive-outline"
                      size="sm"
                      onClick={() => setCancelTarget(item)}
                    >
                      Batalkan Penawaran
                    </Button>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Overlay 19 · Modal Konfirmasi Batalkan Penawaran */}
      <ConfirmationModal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        isConfirming={isCancelling}
        badgeLabel="Konfirmasi Pembatalan Stok"
        badgeTone="penuh"
        title="Batalkan Penawaran Panen Ini?"
        summaryTone="soft"
        summaryItems={
          cancelTarget
            ? [
                {
                  text: `Penawaran: ${cancelTarget.komoditas} Grade ${cancelTarget.grade}, ${formatAngkaId(cancelTarget.volumeTon, 1)} ton, ${formatRupiah(cancelTarget.hargaPerKg)}/kg`,
                },
                {
                  text: `Status saat ini: ${cancelTarget.jumlahTawaranMitra} tawaran masuk dari Mitra Serap sedang menunggu respon Anda.`,
                  tone: "muted",
                },
                {
                  text: `Dampak: Stok ditarik dari daftar panen dan ${cancelTarget.jumlahTawaranMitra} penawaran yang belum disetujui otomatis ditutup.`,
                  tone: "danger",
                },
              ]
            : undefined
        }
        cancelLabel="Kembali"
        confirmLabel="Ya, Batalkan Penawaran"
        confirmVariant="destructive"
      />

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
