"use client";

import * as React from "react";
import {
  Button,
  IconManajemenLahan,
  StatusBadge,
  TanaruvaSelect,
  Toast,
} from "@/components/ui";
import {
  simpanLahanAction,
  type DasborActionState,
} from "@/lib/dasbor-actions";
import { formatAngkaId } from "@/lib/mock-data";
import { KECAMATAN_MALANG_33 } from "@/lib/public-data";

interface PetakLahan {
  id: string;
  namaPetak: string;
  kecamatan: string;
  desaBlok: string;
  luasHa: number;
  komoditasAktif: string;
  statusVerifikasi: "Terverifikasi PPL" | "Menunggu Verifikasi";
}

const INITIAL_LAHAN: PetakLahan[] = [
  {
    id: "lh-01",
    namaPetak: "Lahan Blok A Pandesari",
    kecamatan: "Pujon",
    desaBlok: "Desa Pandesari, Blok A",
    luasHa: 0.8,
    komoditasAktif: "Kentang Granola",
    statusVerifikasi: "Terverifikasi PPL",
  },
  {
    id: "lh-02",
    namaPetak: "Lereng Timur Ngroto",
    kecamatan: "Pujon",
    desaBlok: "Desa Ngroto, Blok Lereng Timur",
    luasHa: 0.6,
    komoditasAktif: "Bawang Merah",
    statusVerifikasi: "Menunggu Verifikasi",
  },
];

const INITIAL_STATE: DasborActionState = { status: "idle" };

export function ManajemenLahanClient() {
  const [lahanList, setLahanList] = React.useState<PetakLahan[]>(INITIAL_LAHAN);
  const [emptyPreview, setEmptyPreview] = React.useState(false);
  const [editing, setEditing] = React.useState<PetakLahan | null>(null);
  const [state, formAction, isPending] = React.useActionState(
    simpanLahanAction,
    INITIAL_STATE
  );
  const [lastState, setLastState] = React.useState<DasborActionState>(INITIAL_STATE);
  const [toastOpen, setToastOpen] = React.useState(false);

  if (state !== lastState && state.status !== "idle") {
    setLastState(state);
    setToastOpen(true);
    if (state.status === "success" && state.data) {
      const nextItem: PetakLahan = {
        id: editing?.id ?? String(state.data.id),
        namaPetak: String(state.data.namaPetak),
        kecamatan: String(state.data.kecamatan),
        desaBlok: String(state.data.desaBlok),
        luasHa: Number(state.data.luasHa),
        komoditasAktif: String(state.data.komoditasAktif),
        statusVerifikasi: "Menunggu Verifikasi",
      };
      setLahanList((prev) =>
        editing
          ? prev.map((item) => (item.id === editing.id ? nextItem : item))
          : [nextItem, ...prev]
      );
      setEditing(null);
      setEmptyPreview(false);
    }
  }

  const visibleList = emptyPreview ? [] : lahanList;
  const totalLuas = visibleList.reduce((acc, item) => acc + item.luasHa, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
            Manajemen Lahan &amp; Kelompok Tani
          </h1>
          <p className="mt-1 text-sm text-ink-muted tabular-nums">
            Gapoktan Tani Maju · Total {formatAngkaId(totalLuas)} ha aktif pada{" "}
            {visibleList.length} petak terdaftar.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={() => setEmptyPreview((prev) => !prev)}
        >
          {emptyPreview ? "Tampilkan Data Lahan" : "Pratinjau Empty State"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Kiri (7 col): Daftar Petak atau Empty State Ramah (Board 13089) */}
        <section className="flex flex-col gap-4 lg:col-span-7">
          {visibleList.length === 0 ? (
            <div className="flex flex-col items-start gap-4 rounded-[24px] bg-surface p-8 shadow-card">
              <IconManajemenLahan size={48} />
              <StatusBadge tone="aman" size="sm">
                EMPTY STATE · PETANI BARU
              </StatusBadge>
              <h2 className="font-display text-xl font-bold text-ink">
                Belum Ada Lahan Terdaftar
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-ink-muted">
                Tambahkan minimal 1 petak lahan di kecamatan Anda agar dapat
                memeriksa kuota aman dan mencatat rencana tanam.
              </p>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setEmptyPreview(false);
                  document.getElementById("lh-nama")?.focus();
                }}
              >
                Daftarkan Lahan Pertama
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-[24px] bg-surface p-6 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-ink">
                  Daftar Petak Lahan Aktif
                </h2>
                <span className="text-xs font-semibold text-ink-muted tabular-nums">
                  {visibleList.length} petak
                </span>
              </div>

              {visibleList.map((petak) => (
                <div
                  key={petak.id}
                  className="grid grid-cols-1 items-center gap-3 rounded-[16px] bg-surface-soft p-4 sm:grid-cols-[1.2fr_1fr_auto]"
                >
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-bold text-ink"
                      title={petak.namaPetak}
                    >
                      {petak.namaPetak}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {petak.desaBlok}, Kec. {petak.kecamatan}
                    </p>
                  </div>

                  <p className="text-xs font-semibold text-ink-muted tabular-nums sm:text-sm">
                    {formatAngkaId(petak.luasHa)} ha · {petak.komoditasAktif}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <StatusBadge
                      tone={
                        petak.statusVerifikasi === "Terverifikasi PPL"
                          ? "aman"
                          : "waspada"
                      }
                      size="sm"
                    >
                      {petak.statusVerifikasi}
                    </StatusBadge>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditing(petak)}
                    >
                      Ubah
                    </Button>
                  </div>
                </div>
              ))}

              {/* Mini-Map Ringkas Lokasi Lahan dengan Footer Rapi Tanpa Overlap */}
              <div className="mt-2 overflow-hidden rounded-[18px] bg-surface-sage">
                <div className="flex flex-col justify-between gap-2 bg-aman-soft px-4 py-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-forest uppercase">
                      Titik Pantau Gapoktan
                    </p>
                    <p className="text-xs font-bold text-ink">
                      Desa Pandesari &amp; Ngroto, Kec. Pujon, Kab. Malang 65391
                    </p>
                  </div>
                  <StatusBadge tone="aman" size="sm">
                    Koordinat Aktif
                  </StatusBadge>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Kanan (5 col): Form Tambah / Ubah Lahan (Simpan Lahan Baru = 1 CTA Primer) */}
        <section className="rounded-[24px] bg-surface p-6 shadow-card lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-ink">
            {editing ? `Ubah Petak: ${editing.namaPetak}` : "Tambah Petak Lahan Baru"}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Rentang luas sah 0,05–50,00 ha per petak.
          </p>

          <form
            key={editing?.id ?? "new-lahan"}
            action={formAction}
            noValidate
            className="mt-5 flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="lh-nama" className="text-xs font-bold text-ink">
                Nama Petak Lahan
              </label>
              <input
                id="lh-nama"
                name="namaPetak"
                type="text"
                defaultValue={editing?.namaPetak ?? ""}
                placeholder="Contoh: Kebun Utara Pandesari"
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
              />
              {state.fieldErrors?.namaPetak ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {state.fieldErrors.namaPetak}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="lh-kec" className="text-xs font-bold text-ink">
                  Kecamatan
                </label>
                <TanaruvaSelect
                  key={`lh-kec-${editing?.id ?? "new"}`}
                  id="lh-kec"
                  name="kecamatan"
                  ariaLabel="Kecamatan"
                  defaultValue={editing?.kecamatan ?? "Pujon"}
                  options={KECAMATAN_MALANG_33.map((k) => ({
                    value: k.nama,
                    label: k.nama,
                  }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="lh-luas" className="text-xs font-bold text-ink">
                  Luas Petak (ha)
                </label>
                <input
                  id="lh-luas"
                  name="luasHa"
                  type="number"
                  step="0.05"
                  min="0.05"
                  max="50"
                  defaultValue={editing?.luasHa ?? 0.35}
                  className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                />
                {state.fieldErrors?.luasHa ? (
                  <p className="text-xs font-semibold text-penuh-text">
                    {state.fieldErrors.luasHa}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="lh-desa" className="text-xs font-bold text-ink">
                Desa &amp; Blok
              </label>
              <input
                id="lh-desa"
                name="desaBlok"
                type="text"
                defaultValue={editing?.desaBlok ?? "Desa Pandesari, Blok B"}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
              />
              {state.fieldErrors?.desaBlok ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {state.fieldErrors.desaBlok}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="lh-kom" className="text-xs font-bold text-ink">
                Komoditas Aktif / Rencana
              </label>
              <TanaruvaSelect
                key={`lh-kom-${editing?.id ?? "new"}`}
                id="lh-kom"
                name="komoditasAktif"
                ariaLabel="Komoditas Aktif / Rencana"
                defaultValue={editing?.komoditasAktif ?? "Kubis Dataran Tinggi"}
                options={[
                  { value: "Kubis Dataran Tinggi", label: "Kubis Dataran Tinggi" },
                  { value: "Kentang Granola", label: "Kentang Granola" },
                  { value: "Bawang Merah", label: "Bawang Merah" },
                  { value: "Tomat Rotasi", label: "Tomat Rotasi" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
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
                isLoading={isPending}
                loadingLabel="Menyimpan..."
              >
                {editing ? "Simpan Perubahan" : "Simpan Lahan Baru"}
              </Button>
            </div>
          </form>
        </section>
      </div>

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
