"use client";

import * as React from "react";
import {
  Button,
  IconKebutuhanPratanam,
  StatusBadge,
  TanaruvaSelect,
  Toast,
  type ToastVariant,
} from "@/components/ui";
import { simpanKebutuhanPratanamAction } from "@/lib/actions/mitra-actions";
import { formatAngkaId, formatRupiah } from "@/lib/domain";

export interface KebutuhanItem {
  id: string;
  komoditas: string;
  grade: "A" | "B" | "Campur";
  volumeTon: number;
  hargaTargetPerKg: number;
  wilayahPrioritas: string;
  periodeKirim: string;
  status: "Aktif" | "Menyimpan...";
}

export function KebutuhanPratanamClient({
  initialKebutuhan = [],
  isVerified = true,
}: {
  initialKebutuhan?: KebutuhanItem[];
  isVerified?: boolean;
}) {
  const [items, setItems] = React.useState<KebutuhanItem[]>(initialKebutuhan);
  const [optimisticItems, addOptimisticItem] = React.useOptimistic(
    items,
    (state: KebutuhanItem[], incoming: KebutuhanItem) => {
      const exists = state.some((item) => item.id === incoming.id);
      if (exists) {
        return state.map((item) => (item.id === incoming.id ? incoming : item));
      }
      return [incoming, ...state];
    }
  );

  const [editing, setEditing] = React.useState<KebutuhanItem | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);

    const payload = {
      komoditas: String(fd.get("komoditas") ?? "Kubis Dataran Tinggi"),
      grade: String(fd.get("grade") ?? "A") as "A" | "B" | "Campur",
      volumeTon: Number(String(fd.get("volumeTon") ?? "0").replace(",", ".")),
      hargaTargetPerKg: Number(String(fd.get("hargaTargetPerKg") ?? "0")),
      wilayahPrioritas: String(fd.get("wilayahPrioritas") ?? ""),
      periodeKirim: String(fd.get("periodeKirim") ?? ""),
    };

    const tempId = editing?.id ?? `kb-${Date.now()}`;
    setFieldErrors({});

    startTransition(async () => {
      // Pembaruan daftar instan via React 19 useOptimistic
      addOptimisticItem({
        id: tempId,
        ...payload,
        status: "Menyimpan...",
      });

      const res = await simpanKebutuhanPratanamAction({
        ...(editing ? { id: editing.id } : {}),
        ...payload,
      });

      if (res.status === "error") {
        setFieldErrors(res.fieldErrors ?? {});
        setToast({
          open: true,
          variant: "error",
          title: res.title ?? "Gagal Menyimpan",
          description: res.message ?? "",
        });
        return;
      }

      const persistedId = res.data?.id ? String(res.data.id) : tempId;
      const savedItem: KebutuhanItem = {
        id: persistedId,
        ...payload,
        status: "Aktif",
      };

      setItems((prev) =>
        editing
          ? prev.map((it) => (it.id === editing.id ? savedItem : it))
          : [savedItem, ...prev]
      );
      setEditing(null);
      form.reset();

      setToast({
        open: true,
        variant: "success",
        title: res.title ?? "Kebutuhan Tersimpan",
        description: res.message ?? "",
      });
    });
  };

  const visibleItems = optimisticItems;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
            Manajemen Kebutuhan Pembelian Pratanam
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Publikasikan target volume dan mutu sejak pratanam agar petani
            menyelaraskan jadwal tanamnya.
          </p>
        </div>
      </div>

      {!isVerified ? (
        <div
          role="status"
          className="rounded-[20px] bg-waspada-soft p-5 shadow-card-sm"
        >
          <p className="font-display text-sm font-bold text-waspada-text">
            Menunggu Verifikasi Akun Mitra Serap oleh DTPHP
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink">
            Publikasi kebutuhan pratanam baru akan terbuka otomatis setelah
            Pemantau DTPHP menyetujui akun usaha Anda.
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Daftar Kebutuhan Pratanam (useOptimistic) */}
        <section className="flex flex-col gap-4 lg:col-span-7">
          {visibleItems.length === 0 ? (
            <div className="flex flex-col items-start gap-4 rounded-[24px] bg-surface p-8 shadow-card">
              <IconKebutuhanPratanam size={48} />
              <StatusBadge tone="aman" size="sm">
                KEBUTUHAN PRATANAM
              </StatusBadge>
              <h2 className="font-display text-xl font-bold text-ink">
                Belum Ada Kebutuhan Pratanam Aktif
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-ink-muted">
                Pasang kebutuhan pratanam agar petani di Kabupaten Malang dapat
                menyesuaikan jadwal tanam dengan target serapan usaha Anda.
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  document.getElementById("kb-komoditas")?.focus();
                }}
              >
                Pasang Kebutuhan Pratanam
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-[24px] bg-surface p-6 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-ink">
                  Kebutuhan Pratanam Terbuka
                </h2>
                <span className="text-xs font-semibold text-ink-muted tabular-nums">
                  {visibleItems.length} komoditas
                </span>
              </div>

              {visibleItems.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 items-center gap-3 rounded-[16px] bg-surface-soft p-4 sm:grid-cols-[200px_1fr_auto]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-surface">
                        Grade {item.grade}
                      </span>
                      <p className="truncate text-sm font-bold text-ink">
                        {item.komoditas}
                      </p>
                    </div>
                    <p className="mt-1 truncate text-xs text-ink-muted">
                      {item.wilayahPrioritas}
                    </p>
                  </div>

                  <p className="text-xs font-semibold text-ink-muted tabular-nums sm:text-sm">
                    {formatAngkaId(item.volumeTon, 1)} ton ·{" "}
                    {formatRupiah(item.hargaTargetPerKg)}/kg · {item.periodeKirim}
                  </p>

                  <div className="flex items-center gap-2 sm:justify-end">
                    <StatusBadge
                      tone={item.status === "Aktif" ? "aman" : "waspada"}
                      size="sm"
                    >
                      {item.status}
                    </StatusBadge>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditing(item)}
                    >
                      Ubah
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Form Tambah / Ubah Kebutuhan Pratanam */}
        <section className="rounded-[24px] bg-surface p-6 shadow-card lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-ink">
            {editing
              ? `Ubah Kebutuhan: ${editing.komoditas}`
              : "Pasang Kebutuhan Pratanam"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Daftar kebutuhan langsung diperbarui seketika saat disimpan.
          </p>

          <form
            key={editing?.id ?? "new-kb"}
            onSubmit={handleSubmit}
            noValidate
            className="mt-5 flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kb-komoditas" className="text-xs font-bold text-ink">
                  Komoditas
                </label>
                <TanaruvaSelect
                  key={`kb-kom-${editing?.id ?? "new"}`}
                  id="kb-komoditas"
                  name="komoditas"
                  ariaLabel="Komoditas"
                  defaultValue={editing?.komoditas ?? "Kubis Dataran Tinggi"}
                  options={[
                    { value: "Kubis Dataran Tinggi", label: "Kubis Dataran Tinggi" },
                    { value: "Kentang Granola", label: "Kentang Granola" },
                    { value: "Bawang Merah", label: "Bawang Merah" },
                    { value: "Tomat Rotasi", label: "Tomat Rotasi" },
                    { value: "Jagung Pipilan", label: "Jagung Pipilan" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kb-grade" className="text-xs font-bold text-ink">
                  Standar Mutu
                </label>
                <TanaruvaSelect
                  key={`kb-grade-${editing?.id ?? "new"}`}
                  id="kb-grade"
                  name="grade"
                  ariaLabel="Standar Mutu"
                  defaultValue={editing?.grade ?? "A"}
                  options={[
                    { value: "A", label: "Grade A" },
                    { value: "B", label: "Grade B" },
                    { value: "Campur", label: "Campur" },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kb-vol" className="text-xs font-bold text-ink">
                  Target Volume (ton)
                </label>
                <input
                  id="kb-vol"
                  name="volumeTon"
                  type="number"
                  step="0.5"
                  defaultValue={editing?.volumeTon ?? 12}
                  className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                />
                {fieldErrors.volumeTon ? (
                  <p className="text-xs font-semibold text-penuh-text">
                    {fieldErrors.volumeTon}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kb-harga" className="text-xs font-bold text-ink">
                  Harga Acuan (Rp/kg)
                </label>
                <input
                  id="kb-harga"
                  name="hargaTargetPerKg"
                  type="number"
                  step="100"
                  defaultValue={editing?.hargaTargetPerKg ?? 13500}
                  className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                />
                {fieldErrors.hargaTargetPerKg ? (
                  <p className="text-xs font-semibold text-penuh-text">
                    {fieldErrors.hargaTargetPerKg}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kb-wil" className="text-xs font-bold text-ink">
                  Wilayah Prioritas
                </label>
                <input
                  id="kb-wil"
                  name="wilayahPrioritas"
                  type="text"
                  defaultValue={editing?.wilayahPrioritas ?? "Pujon & Wajak"}
                  className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kb-per" className="text-xs font-bold text-ink">
                  Periode Kirim
                </label>
                <input
                  id="kb-per"
                  name="periodeKirim"
                  type="text"
                  defaultValue={editing?.periodeKirim ?? "Maret 2027"}
                  className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              {editing ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditing(null)}
                >
                  Batal Ubah
                </Button>
              ) : null}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={!isVerified}
                title={
                  !isVerified
                    ? "Aktif setelah akun Mitra Serap disetujui Pemantau DTPHP"
                    : undefined
                }
                isLoading={isPending}
                loadingLabel="Menyimpan..."
              >
                {editing ? "Simpan Perubahan" : "Simpan Kebutuhan"}
              </Button>
            </div>
          </form>
        </section>
      </div>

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
