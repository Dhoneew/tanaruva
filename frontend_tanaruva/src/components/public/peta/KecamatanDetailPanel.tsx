"use client";

import Link from "next/link";
import { AnimatedBar } from "@/components/motion/TanaruvaMotion";
import { StatusBadge, buttonVariants } from "@/components/ui";
import type { KecamatanPanganData } from "@/lib/public-data";
import {
  getNeracaBadgeProps,
  getZonaBadgeProps,
  type PetaTab,
} from "./peta-helpers";

interface KecamatanDetailPanelProps {
  selected: KecamatanPanganData;
  activeTab: PetaTab;
  komoditas: string;
  periode: string;
  onSelectDistrict: (id: string) => void;
}

const DEFISIT_CHIPS = [
  { id: "kepanjen", label: "Kepanjen 74%" },
  { id: "lawang", label: "Lawang 78%" },
  { id: "singosari", label: "Singosari 81%" },
] as const;

const SURPLUS_CHIPS = [
  { id: "pujon", label: "Pujon 142%" },
  { id: "gondanglegi", label: "Gondanglegi 135%" },
  { id: "poncokusumo", label: "Poncokusumo 128%" },
] as const;

export function KecamatanDetailPanel({
  selected,
  activeTab,
  komoditas,
  periode,
  onSelectDistrict,
}: KecamatanDetailPanelProps) {
  const zonaBadge = getZonaBadgeProps(selected);
  const neracaBadge = getNeracaBadgeProps(selected);

  return (
    <aside className="flex flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-card lg:col-span-4">
      {activeTab === "zonasi" ? (
        <>
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Detail Wilayah Terpilih
            </p>
            <h2 className="font-display text-2xl font-bold text-ink">
              Kec. {selected.nama}
            </h2>
            <p className="text-sm text-ink-muted">
              {komoditas}, {periode}
            </p>
            <div className="pt-1">
              <StatusBadge tone={zonaBadge.tone}>{zonaBadge.label}</StatusBadge>
            </div>
          </div>

          <div className="flex flex-col gap-3.5 rounded-[16px] bg-surface-soft p-4">
            <p className="text-xs font-bold text-ink tabular-nums">
              {selected.hasDataDasar
                ? `Total Luas Aktif: ${selected.luasAktifHa.toLocaleString(
                    "id-ID"
                  )} ha / Kuota Aman ${selected.kuotaAmanHa.toLocaleString(
                    "id-ID"
                  )} ha`
                : "Data dasar luas tanam belum tersedia"}
            </p>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-divider">
              <AnimatedBar
                percent={Math.min(100, selected.rasioKuotaPersen)}
                delay={0}
                duration={0.5}
                className={["rounded-full", zonaBadge.barClass].join(" ")}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[14px] bg-aman-soft p-3">
                <p className="text-[11px] font-medium text-forest">
                  Terverifikasi Pemantau
                </p>
                <p className="mt-1 font-display text-xl font-bold text-forest tabular-nums">
                  {selected.hasDataDasar ? `${selected.terverifikasiHa} ha` : "—"}
                </p>
              </div>

              <div className="rounded-[14px] bg-waspada-soft p-3">
                <p className="text-[11px] font-medium text-waspada-text">
                  Menunggu Verifikasi
                </p>
                <p className="mt-1 font-display text-xl font-bold text-waspada-text tabular-nums">
                  {selected.hasDataDasar
                    ? `${selected.menungguVerifikasiHa} ha`
                    : "—"}
                </p>
              </div>
            </div>

            <p className="text-xs text-ink-muted tabular-nums">
              {selected.hasDataDasar
                ? `${selected.jumlahRencanaAktif} rencana aktif, diperbarui ${selected.diperbarui}`
                : "Menunggu kalibrasi BPS & verifikasi awal PPL"}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-display text-base font-bold text-ink">
              Alternatif Komoditas Aman
            </h3>
            <div className="flex flex-col gap-2.5">
              {selected.alternatifAman.map((alt, i) => (
                <div
                  key={alt.komoditas}
                  className="flex items-center justify-between gap-3 rounded-[14px] bg-surface-sage p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">
                      {i + 1}. {alt.komoditas}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">{alt.detail}</p>
                  </div>
                  <StatusBadge tone="lime" size="sm" className="shrink-0">
                    Skor {alt.skor}
                  </StatusBadge>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/masuk?next=/dasbor/petani/perencana-tanam"
            className={buttonVariants({
              variant: "primary",
              size: "lg",
              fullWidth: true,
            })}
          >
            Buat Rencana Tanam
          </Link>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Neraca Pangan Kecamatan Terpilih
            </p>
            <h2 className="font-display text-2xl font-bold text-ink">
              Kec. {selected.nama}: {komoditas}
            </h2>
            <p className="text-sm text-ink-muted">Periode {periode}</p>
            <div className="pt-1">
              <StatusBadge tone={neracaBadge.tone}>
                {neracaBadge.label}
              </StatusBadge>
            </div>
          </div>

          <div
            className={[
              "flex flex-col gap-2 rounded-[16px] p-4",
              selected.statusNeraca === "defisit"
                ? "bg-penuh-bg"
                : "bg-aman-soft",
            ].join(" ")}
          >
            <p className="text-sm font-bold text-ink tabular-nums">
              {selected.hasDataDasar
                ? selected.selisihNeracaTon < 0
                  ? `Kekurangan pasokan sebesar ${Math.abs(
                      selected.selisihNeracaTon
                    )} ton`
                  : `Surplus pasokan sebesar +${selected.selisihNeracaTon} ton`
                : "Data neraca wilayah menunggu kalibrasi"}
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {selected.saranDistribusi}
            </p>
            {selected.hasDataDasar ? (
              <div className="mt-2 grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-[12px] bg-surface px-3 py-2">
                  <p className="text-[11px] text-ink-muted">Produksi</p>
                  <p className="font-display text-base font-bold text-ink tabular-nums">
                    {selected.produksiTon.toLocaleString("id-ID")} ton
                  </p>
                </div>
                <div className="rounded-[12px] bg-surface px-3 py-2">
                  <p className="text-[11px] text-ink-muted">Kebutuhan</p>
                  <p className="font-display text-base font-bold text-ink tabular-nums">
                    {selected.kebutuhanTon.toLocaleString("id-ID")} ton
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-display text-base font-bold text-ink">
              Wilayah Perlu Perhatian Khusus
            </h3>

            <div className="rounded-[14px] bg-penuh-bg/75 p-3.5">
              <p className="text-xs font-bold text-penuh-text">
                Prioritas Defisit
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {DEFISIT_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => onSelectDistrict(chip.id)}
                    className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-penuh-text shadow-card-sm hover:bg-surface-soft cursor-pointer tabular-nums"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[14px] bg-aman-soft p-3.5">
              <p className="text-xs font-bold text-forest">Penyangga Surplus</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SURPLUS_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => onSelectDistrict(chip.id)}
                    className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-forest shadow-card-sm hover:bg-surface-soft cursor-pointer tabular-nums"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Link
            href="/masuk?next=/dasbor/petani/perencana-tanam"
            className={buttonVariants({
              variant: "primary",
              size: "lg",
              fullWidth: true,
            })}
          >
            Atur Rencana &amp; Pasokan
          </Link>
        </>
      )}
    </aside>
  );
}
