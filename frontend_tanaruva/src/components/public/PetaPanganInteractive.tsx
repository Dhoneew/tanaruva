"use client";

import * as React from "react";
import { Copy, X } from "lucide-react";
import { RiseTitle, SlidingPill } from "@/components/motion/TanaruvaMotion";
import { Button, StatusBadge, TanaruvaSelect, Toast } from "@/components/ui";
import {
  KECAMATAN_MALANG_33,
  KOMODITAS_FILTER_OPTIONS,
  PERIODE_OPTIONS,
  type KecamatanPanganData,
} from "@/lib/public-data";
import { KecamatanDetailPanel } from "./peta/KecamatanDetailPanel";
import { KecamatanSidebarList } from "./peta/KecamatanSidebarList";
import { MalangMapCanvas } from "./peta/MalangMapCanvas";
import {
  getNeracaBadgeProps,
  getZonaBadgeProps,
  type PetaTab,
} from "./peta/peta-helpers";
import { TabelWilayahMalang } from "./TabelWilayahMalang";

export type { PetaTab };

interface PetaPanganInteractiveProps {
  initialTab?: PetaTab;
  initialView?: "peta" | "tabel";
  initialKecamatanId?: string;
  initialKomoditas?: string;
  kecamatanList?: KecamatanPanganData[];
}

export function PetaPanganInteractive({
  initialTab = "zonasi",
  initialView = "peta",
  initialKecamatanId,
  initialKomoditas,
  kecamatanList = KECAMATAN_MALANG_33,
}: PetaPanganInteractiveProps) {
  const [activeTab, setActiveTab] = React.useState<PetaTab>(initialTab);
  const [viewMode, setViewMode] = React.useState<"peta" | "tabel">(initialView);

  const districts =
    kecamatanList.length > 0 ? kecamatanList : KECAMATAN_MALANG_33;

  const defaultId =
    initialKecamatanId && districts.some((k) => k.id === initialKecamatanId)
      ? initialKecamatanId
      : initialTab === "neraca"
      ? "kepanjen"
      : "poncokusumo";

  const [selectedId, setSelectedId] = React.useState<string>(defaultId);
  const [komoditas, setKomoditas] = React.useState<string>(
    initialKomoditas &&
      KOMODITAS_FILTER_OPTIONS.includes(
        initialKomoditas as (typeof KOMODITAS_FILTER_OPTIONS)[number]
      )
      ? initialKomoditas
      : initialTab === "neraca"
      ? "Bawang Merah"
      : "Cabai Rawit"
  );
  const [periode, setPeriode] = React.useState<string>(PERIODE_OPTIONS[0]);
  const [kodePosQuery, setKodePosQuery] = React.useState<string>("");
  const [zoom, setZoom] = React.useState<number>(1);
  const [toastOpen, setToastOpen] = React.useState(false);

  const selected =
    districts.find((k) => k.id === selectedId) ?? districts[0];

  const districtLookup = React.useMemo(() => {
    const map = new Map<string, KecamatanPanganData>();
    for (const d of districts) map.set(d.id, d);
    return map;
  }, [districts]);

  const sidebarDistricts = React.useMemo(() => {
    const q = kodePosQuery.trim().toLowerCase();
    if (!q) return districts;
    return districts.filter(
      (d) =>
        d.kodePos.includes(q) ||
        d.nama.toLowerCase().includes(q) ||
        d.klaster.toLowerCase().includes(q)
    );
  }, [kodePosQuery, districts]);

  const handleTabSwitch = (nextTab: PetaTab) => {
    setActiveTab(nextTab);
    if (nextTab === "neraca" && selectedId === "poncokusumo") {
      setSelectedId("kepanjen");
      setKomoditas("Bawang Merah");
    }
  };

  const handleCopyLocation = async () => {
    const locationString = `${selected.desaContoh}, Kec. ${selected.nama}, Malang ${selected.kodePos}`;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(locationString);
      }
    } catch {
      // Tetap tampilkan toast konfirmasi bila clipboard tidak tersedia
    }
    setToastOpen(true);
  };

  if (viewMode === "tabel") {
    return (
      <div className="flex-1 bg-canvas">
        <TabelWilayahMalang
          kecamatanList={districts}
          onBackToMap={() => setViewMode("peta")}
        />
      </div>
    );
  }

  const zonaBadge = getZonaBadgeProps(selected);
  const neracaBadge = getNeracaBadgeProps(selected);

  return (
    <section className="flex-1 bg-canvas">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-8 sm:py-8">
        {/* Baris Judul + Switch Tab #11120D */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <RiseTitle
              key={activeTab}
              text={
                activeTab === "zonasi"
                  ? "Peta Pangan Publik Kabupaten Malang"
                  : "Peta Neraca Pangan Kabupaten Malang"
              }
              as="h1"
              className="font-display text-2xl font-bold text-ink sm:text-[28px]"
            />
            <p className="mt-1 text-sm text-ink-muted">
              {activeTab === "zonasi"
                ? "Pantau kapasitas kuota tanam di 33 kecamatan sebelum memulai musim tanam."
                : "Bandingkan proyeksi produksi dan kebutuhan pangan di 33 kecamatan Kabupaten Malang."}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Mode Peta Pangan"
            className="inline-flex w-fit items-center rounded-full bg-surface p-1 shadow-card-sm"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "zonasi"}
              onClick={() => handleTabSwitch("zonasi")}
              className={[
                "relative inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold transition-colors cursor-pointer",
                activeTab === "zonasi"
                  ? "text-surface"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {activeTab === "zonasi" ? (
                <SlidingPill layoutId="peta-pangan-mode-pill" />
              ) : null}
              <span className="relative z-10">Zonasi Kuota Tanam</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "neraca"}
              onClick={() => handleTabSwitch("neraca")}
              className={[
                "relative inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold transition-colors cursor-pointer",
                activeTab === "neraca"
                  ? "text-surface"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {activeTab === "neraca" ? (
                <SlidingPill layoutId="peta-pangan-mode-pill" />
              ) : null}
              <span className="relative z-10">Neraca Pangan</span>
            </button>
          </div>
        </div>

        {/* Filter Bar Identik di Kedua Tab */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm shadow-card-sm">
            <span className="text-xs font-medium text-ink-muted">
              Pilih Kecamatan:
            </span>
            <TanaruvaSelect
              variant="inline"
              ariaLabel="Pilih Kecamatan"
              value={selectedId}
              onChange={setSelectedId}
              menuMinWidth={210}
              options={districts.map((k) => ({ value: k.id, label: k.nama }))}
            />
          </div>

          <div className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm shadow-card-sm">
            <span className="text-xs font-medium text-ink-muted">
              Pilih Komoditas:
            </span>
            <TanaruvaSelect
              variant="inline"
              ariaLabel="Pilih Komoditas"
              value={komoditas}
              onChange={setKomoditas}
              menuMinWidth={220}
              options={KOMODITAS_FILTER_OPTIONS.map((item) => ({
                value: item,
                label: item,
              }))}
            />
          </div>

          <div className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm shadow-card-sm">
            <span className="text-xs font-medium text-ink-muted">Periode:</span>
            <TanaruvaSelect
              variant="inline"
              ariaLabel="Pilih Periode"
              value={periode}
              onChange={setPeriode}
              menuMinWidth={180}
              options={PERIODE_OPTIONS.map((p) => ({ value: p, label: p }))}
            />
          </div>

          <Button
            variant="secondary"
            size="md"
            onClick={() => setViewMode("tabel")}
          >
            Mode Tabel Wilayah
          </Button>
        </div>

        {/* Grid Utama: Peta + Sidebar 33 Kecamatan + Panel Detail */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <div className="flex flex-col overflow-hidden rounded-[24px] bg-surface shadow-card lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-muted">
                <span>Kabupaten Malang</span>
                <span aria-hidden="true">&rsaquo;</span>
                <span>{selected.klaster}</span>
                <span aria-hidden="true">&rsaquo;</span>
                <StatusBadge
                  tone={
                    activeTab === "zonasi" ? zonaBadge.tone : neracaBadge.tone
                  }
                  size="sm"
                >
                  {selected.nama}
                </StatusBadge>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="kode-pos-filter"
                  className="text-xs font-medium text-ink-muted"
                >
                  Kode Pos
                </label>
                <div className="relative flex items-center">
                  <input
                    id="kode-pos-filter"
                    type="text"
                    value={kodePosQuery}
                    onChange={(e) => {
                      const val = e.target.value;
                      setKodePosQuery(val);
                      const exact = districts.find(
                        (k) => k.kodePos === val.trim()
                      );
                      if (exact) setSelectedId(exact.id);
                    }}
                    placeholder={selected.kodePos}
                    className="h-9 w-28 rounded-[12px] bg-surface-soft pr-7 pl-3 text-xs font-bold text-ink tabular-nums placeholder:text-ink focus:outline-2 focus:outline-forest"
                  />
                  {kodePosQuery ? (
                    <button
                      type="button"
                      aria-label="Hapus pencarian kode pos"
                      onClick={() => setKodePosQuery("")}
                      className="absolute right-2 text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_248px]">
              <MalangMapCanvas
                selected={selected}
                activeTab={activeTab}
                zoom={zoom}
                districtLookup={districtLookup}
                onZoomIn={() =>
                  setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))
                }
                onZoomOut={() =>
                  setZoom((z) => Math.max(0.9, Number((z - 0.15).toFixed(2))))
                }
                onSelectDistrict={setSelectedId}
              />
              <KecamatanSidebarList
                districts={sidebarDistricts}
                selectedId={selected.id}
                activeTab={activeTab}
                onSelect={setSelectedId}
              />
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-divider bg-surface-soft/80 px-5 py-4 sm:flex-row sm:items-center">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(190px,auto)_1fr] sm:items-center sm:gap-5">
                <div className="rounded-[12px] bg-surface px-3.5 py-2 shadow-card-sm">
                  <p className="text-[11px] font-medium text-ink-muted">
                    Desa / Blok Pantau
                  </p>
                  <p className="text-xs font-bold text-ink">
                    {selected.desaContoh}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    Lokasi Terpilih
                  </p>
                  <p className="truncate text-sm font-bold text-ink">
                    {selected.desaContoh}, Kec. {selected.nama}, Malang{" "}
                    {selected.kodePos}
                  </p>
                </div>
              </div>

              <Button
                variant="secondary"
                size="md"
                onClick={handleCopyLocation}
                className="shrink-0"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                Salin Lokasi
              </Button>
            </div>
          </div>

          <KecamatanDetailPanel
            selected={selected}
            activeTab={activeTab}
            komoditas={komoditas}
            periode={periode}
            onSelectDistrict={setSelectedId}
          />
        </div>
      </div>

      <Toast
        open={toastOpen}
        variant="success"
        badgeLabel="Lokasi Disalin"
        title="Alamat Wilayah Berhasil Disalin"
        description={`${selected.desaContoh}, Kec. ${selected.nama}, Malang ${selected.kodePos} siap ditempel ke catatan atau pesan koordinasi.`}
        onClose={() => setToastOpen(false)}
      />
    </section>
  );
}
