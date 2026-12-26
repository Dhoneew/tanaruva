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
  type DasborActionState,
} from "@/lib/dasbor-actions";
import { formatAngkaId, formatRupiah } from "@/lib/mock-data";

interface PenawaranItem {
  id: string;
  komoditas: string;
  grade: "A" | "B" | "C";
  volumeTon: number;
  hargaPerKg: number;
  tanggalPanen: string;
  jumlahTawaranMitra: number;
  status: "Aktif" | "Dibatalkan";
}

interface TawaranMitraMasuk {
  id: string;
  mitra: string;
  komoditas: string;
  grade: "A" | "B";
  volumeTon: number;
  hargaPerKg: number;
  jadwalJemput: string;
  status: "Menunggu Respon" | "Diterima" | "Ditolak";
}

const INITIAL_PENAWARAN: PenawaranItem[] = [
  {
    id: "pnw-01",
    komoditas: "Kentang Granola",
    grade: "A",
    volumeTon: 3.5,
    hargaPerKg: 16500,
    tanggalPanen: "18 Feb 2027",
    jumlahTawaranMitra: 2,
    status: "Aktif",
  },
  {
    id: "pnw-02",
    komoditas: "Kubis Dataran Tinggi",
    grade: "A",
    volumeTon: 4.2,
    hargaPerKg: 13094,
    tanggalPanen: "25 Feb 2027",
    jumlahTawaranMitra: 1,
    status: "Aktif",
  },
];

const INITIAL_TAWARAN_MASUK: TawaranMitraMasuk[] = [
  {
    id: "twr-01",
    mitra: "CV Pangan Sejahtera",
    komoditas: "Kentang Granola",
    grade: "A",
    volumeTon: 2.5,
    hargaPerKg: 16500,
    jadwalJemput: "2 Jan 2027, Pasar Pujon",
    status: "Menunggu Respon",
  },
  {
    id: "twr-02",
    mitra: "UMKM Keripik Kres Malang",
    komoditas: "Kentang Granola",
    grade: "B",
    volumeTon: 1.0,
    hargaPerKg: 12800,
    jadwalJemput: "4 Jan 2027, Gudang Batu",
    status: "Menunggu Respon",
  },
];

const INITIAL_FORM_STATE: DasborActionState = { status: "idle" };

export function KelolaPanenClient() {
  const [penawaranList, setPenawaranList] =
    React.useState<PenawaranItem[]>(INITIAL_PENAWARAN);
  const [tawaranMasuk, setTawaranMasuk] = React.useState<TawaranMitraMasuk[]>(
    INITIAL_TAWARAN_MASUK
  );
  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const [cancelTarget, setCancelTarget] = React.useState<PenawaranItem | null>(
    null
  );
  const [isCancelling, startCancel] = React.useTransition();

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
    setTawaranMasuk((prev) =>
      prev.map((t) => (t.id === tawaran.id ? { ...t, status: keputusan } : t))
    );
    setToast({
      open: true,
      variant: "success",
      title:
        keputusan === "Diterima"
          ? "Tawaran Mitra Serap Diterima"
          : "Tawaran Mitra Ditolak",
      description:
        keputusan === "Diterima"
          ? `${tawaran.mitra} (${formatAngkaId(tawaran.volumeTon, 1)} ton ${tawaran.komoditas}) resmi disetujui. Nomor WhatsApp pengadaan kini terbuka untuk koordinasi jemput.`
          : `Penawaran dari ${tawaran.mitra} ditutup dan stok kembali tersedia untuk mitra lain.`,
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
                Estimasi stok tersedia di lahan saat ini: 5,0 ton. Volume
                penawaran tidak boleh melebihi estimasi stok.
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-forest px-3.5 py-1.5 text-xs font-bold text-surface">
              Grade A · Standar Grosir
            </span>
          </div>

          <form action={formAction} noValidate className="mt-5 flex flex-col gap-4">
            <input type="hidden" name="stokTersediaTon" value="5" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kp-komoditas" className="text-xs font-bold text-ink">
                  Komoditas Panen
                </label>
                <TanaruvaSelect
                  id="kp-komoditas"
                  name="komoditas"
                  ariaLabel="Komoditas Panen"
                  defaultValue="Kentang Granola"
                  options={[
                    { value: "Kentang Granola", label: "Kentang Granola" },
                    { value: "Kubis Dataran Tinggi", label: "Kubis Dataran Tinggi" },
                    { value: "Bawang Merah", label: "Bawang Merah" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kp-grade" className="text-xs font-bold text-ink">
                  Mutu / Grade
                </label>
                <TanaruvaSelect
                  id="kp-grade"
                  name="grade"
                  ariaLabel="Mutu / Grade"
                  defaultValue="A"
                  options={[
                    { value: "A", label: "Grade A (Ritel & Grosir)" },
                    { value: "B", label: "Grade B (UMKM & Olahan)" },
                    { value: "C", label: "Grade C (Sortir Lokal)" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kp-volume" className="text-xs font-bold text-ink">
                  Volume Ditawarkan (ton)
                </label>
                <input
                  id="kp-volume"
                  name="volumeTon"
                  type="number"
                  step="0.1"
                  defaultValue="3.5"
                  className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                />
                {formState.fieldErrors?.volumeTon ? (
                  <p className="text-xs font-semibold text-penuh-text">
                    {formState.fieldErrors.volumeTon}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kp-harga" className="text-xs font-bold text-ink">
                  Harga Acuan (Rp/kg)
                </label>
                <input
                  id="kp-harga"
                  name="hargaPerKg"
                  type="number"
                  step="100"
                  defaultValue="16500"
                  className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kp-tanggal" className="text-xs font-bold text-ink">
                  Tanggal Estimasi Panen (min. 14 hari)
                </label>
                <input
                  id="kp-tanggal"
                  name="tanggalPanen"
                  type="date"
                  defaultValue="2027-02-20"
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
          {tawaranMasuk.map((item) => (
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
                  {formatRupiah(item.hargaPerKg)}/kg · Jemput {item.jadwalJemput}
                </p>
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
          ))}
        </div>
      </section>

      {/* Daftar Penawaran Panen Aktif Milik Petani */}
      <section className="rounded-[24px] bg-surface p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-ink">
          Daftar Penawaran Panen Anda
        </h2>

        <div className="mt-4 flex flex-col gap-3">
          {penawaranList.map((item) => (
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
                {formatRupiah(item.hargaPerKg)}/kg · Panen {item.tanggalPanen} ·{" "}
                {item.jumlahTawaranMitra} tawaran masuk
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
          ))}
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
