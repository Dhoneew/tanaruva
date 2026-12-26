"use client";

import * as React from "react";
import Link from "next/link";
import { Copy, Minus, Plus, X } from "lucide-react";
import {
  AnimatedBar,
  RiseTitle,
  SlidingPill,
} from "@/components/motion/TanaruvaMotion";
import {
  Button,
  StatusBadge,
  TanaruvaSelect,
  Toast,
  type StatusBadgeTone,
  buttonVariants,
} from "@/components/ui";
import {
  MALANG_COASTLINE_PATH,
  MALANG_DISTRICT_POLYGONS,
  MALANG_ENCLAVES,
  MALANG_OCEAN_PATH,
  MALANG_RIVER_PATH,
} from "@/lib/malang-map-paths";
import {
  KECAMATAN_MALANG_33,
  KOMODITAS_FILTER_OPTIONS,
  PERIODE_OPTIONS,
  type KecamatanPanganData,
} from "@/lib/public-data";
import { TabelWilayahMalang } from "./TabelWilayahMalang";

export type PetaTab = "zonasi" | "neraca";

interface PetaPanganInteractiveProps {
  initialTab?: PetaTab;
  initialView?: "peta" | "tabel";
  initialKecamatanId?: string;
  initialKomoditas?: string;
}

function getPolygonFill(item: KecamatanPanganData | undefined, tab: PetaTab) {
  if (!item || !item.hasDataDasar) return "#DCE6D1";

  if (tab === "neraca") {
    if (item.statusNeraca === "defisit") return "#C42B1C";
    if (item.statusNeraca === "surplus") return "#2F6B1E";
    return "#BFD931";
  }

  if (item.statusZona === "penuh") return "#C42B1C";
  if (item.statusZona === "waspada") return "#FFD62F";
  if (item.rasioKuotaPersen >= 65) return "#2F6B1E";
  if (item.rasioKuotaPersen >= 55) return "#9BC930";
  return "#BFD931";
}

function getPolygonTextColor(
  item: KecamatanPanganData | undefined,
  tab: PetaTab
) {
  const fill = getPolygonFill(item, tab);
  if (fill === "#2F6B1E" || fill === "#C42B1C") return "#FFFBF5";
  return "#11120D";
}

function getPolygonActiveStroke(
  item: KecamatanPanganData | undefined,
  tab: PetaTab
) {
  if (!item || !item.hasDataDasar) return "#4B5E46";

  if (tab === "neraca") {
    if (item.statusNeraca === "defisit") return "#A82014";
    if (item.statusNeraca === "surplus") return "#2E6B1E";
    return "#4B5E46";
  }

  if (item.statusZona === "penuh") return "#A82014";
  if (item.statusZona === "waspada") return "#9A7000";
  if (item.statusZona === "aman") return "#2E6B1E";
  return "#4B5E46";
}

function getZonaBadgeProps(item: KecamatanPanganData): {
  label: string;
  tone: StatusBadgeTone;
  barClass: string;
} {
  if (!item.hasDataDasar) {
    return {
      label: "Data Dasar Belum Tersedia",
      tone: "netral",
      barClass: "bg-divider",
    };
  }
  if (item.statusZona === "penuh") {
    return {
      label: `Zona Merah, Kuota Penuh ${item.rasioKuotaPersen}%`,
      tone: "penuh",
      barClass: "bg-danger",
    };
  }
  if (item.statusZona === "waspada") {
    return {
      label: `Zona Kuning, Waspada ${item.rasioKuotaPersen}%`,
      tone: "waspada",
      barClass: "bg-waspada-accent",
    };
  }
  return {
    label: `Zona Hijau, Aman ${item.rasioKuotaPersen}%`,
    tone: "aman",
    barClass: "bg-leaf",
  };
}

function getNeracaBadgeProps(item: KecamatanPanganData): {
  label: string;
  tone: StatusBadgeTone;
} {
  if (!item.hasDataDasar) {
    return { label: "Menunggu Kalibrasi BPS", tone: "netral" };
  }
  if (item.statusNeraca === "defisit") {
    return {
      label: `Defisit Pangan, Rasio ${item.rasioNeracaPersen}%`,
      tone: "penuh",
    };
  }
  if (item.statusNeraca === "surplus") {
    return {
      label: `Surplus Pangan, Rasio ${item.rasioNeracaPersen}%`,
      tone: "aman",
    };
  }
  return {
    label: `Neraca Seimbang, Rasio ${item.rasioNeracaPersen}%`,
    tone: "lime",
  };
}

export function PetaPanganInteractive({
  initialTab = "zonasi",
  initialView = "peta",
  initialKecamatanId,
  initialKomoditas,
}: PetaPanganInteractiveProps) {
  const [activeTab, setActiveTab] = React.useState<PetaTab>(initialTab);
  const [viewMode, setViewMode] = React.useState<"peta" | "tabel">(initialView);

  const defaultId =
    initialKecamatanId &&
    KECAMATAN_MALANG_33.some((k) => k.id === initialKecamatanId)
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
    KECAMATAN_MALANG_33.find((k) => k.id === selectedId) ??
    KECAMATAN_MALANG_33[0];

  const districtLookup = React.useMemo(() => {
    const map = new Map<string, KecamatanPanganData>();
    for (const d of KECAMATAN_MALANG_33) map.set(d.id, d);
    return map;
  }, []);

  const sidebarDistricts = React.useMemo(() => {
    const q = kodePosQuery.trim().toLowerCase();
    if (!q) return KECAMATAN_MALANG_33;
    return KECAMATAN_MALANG_33.filter(
      (d) =>
        d.kodePos.includes(q) ||
        d.nama.toLowerCase().includes(q) ||
        d.klaster.toLowerCase().includes(q)
    );
  }, [kodePosQuery]);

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
      // Fallback: tetap tampilkan toast konfirmasi
    }
    setToastOpen(true);
  };

  if (viewMode === "tabel") {
    return (
      <div className="flex-1 bg-canvas">
        <TabelWilayahMalang onBackToMap={() => setViewMode("peta")} />
      </div>
    );
  }

  const zonaBadge = getZonaBadgeProps(selected);
  const neracaBadge = getNeracaBadgeProps(selected);

  return (
    <section className="flex-1 bg-canvas">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-8 sm:py-8">
        {/* Baris Judul + Switch Tab #11120D (Struktur Identik -> Zero Layout Shift) */}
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

        {/* Filter Bar Identik di Kedua Tab (Zero Layout Shift) */}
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
              options={KECAMATAN_MALANG_33.map((k) => ({
                value: k.id,
                label: k.nama,
              }))}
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
              options={PERIODE_OPTIONS.map((p) => ({
                value: p,
                label: p,
              }))}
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

        {/* Grid Utama: Kiri Peta Interaktif + Sidebar 33 Kecamatan, Kanan Panel Detail */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri (8 kolom) */}
          <div className="flex flex-col overflow-hidden rounded-[24px] bg-surface shadow-card lg:col-span-8">
            {/* Baris Breadcrumb + Input Kode Pos */}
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
                      const exact = KECAMATAN_MALANG_33.find(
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

            {/* Area Tengah: Kanvas SVG Peta + Daftar 33 Kecamatan */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_248px]">
              {/* Kanvas Peta SVG Kabupaten Malang */}
              <div className="relative min-h-[420px] overflow-hidden bg-[#F3F7EC] sm:min-h-[500px]">
                {/* Pil Status Wilayah Aktif Kiri Atas */}
                <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 rounded-full bg-surface/95 px-3.5 py-1.5 text-xs shadow-card-sm">
                  <span className="font-bold text-ink">
                    Kec. {selected.nama}
                  </span>
                  <span className="text-ink-muted tabular-nums">
                    {selected.kodePos},{" "}
                    {activeTab === "zonasi"
                      ? selected.hasDataDasar
                        ? `${selected.rasioKuotaPersen}%`
                        : "Belum Tersedia"
                      : selected.hasDataDasar
                      ? `Neraca ${selected.rasioNeracaPersen}%`
                      : "Belum Tersedia"}
                  </span>
                </div>

                {/* Tombol Zoom Kanan Atas */}
                <div className="absolute top-3.5 right-3.5 z-10 flex flex-col overflow-hidden rounded-[12px] bg-surface shadow-card-sm">
                  <button
                    type="button"
                    aria-label="Perbesar peta"
                    onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
                    className="flex h-10 w-10 items-center justify-center border-b border-divider text-ink hover:bg-surface-soft cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Perkecil peta"
                    onClick={() => setZoom((z) => Math.max(0.9, Number((z - 0.15).toFixed(2))))}
                    className="flex h-10 w-10 items-center justify-center text-ink hover:bg-surface-soft cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* SVG Interaktif Kabupaten Malang */}
                <div className="flex h-full w-full items-center justify-center p-2">
                  <svg
                    viewBox="0 0 612 536"
                    role="img"
                    aria-label="Peta interaktif Kabupaten Malang"
                    style={{
                      transform: `scale(${zoom})`,
                      transformOrigin: "center center",
                    }}
                    className="h-full max-h-[500px] w-full transition-transform duration-200"
                  >
                    {/* Latar Daratan & Samudra Hindia */}
                    <rect width="612" height="536" fill="#F3F7EC" />
                    <path
                      transform={`translate(${MALANG_OCEAN_PATH.tx}, ${MALANG_OCEAN_PATH.ty})`}
                      d={MALANG_OCEAN_PATH.d}
                      fill="#DCECF0"
                    />
                    <path
                      transform={`translate(${MALANG_COASTLINE_PATH.tx}, ${MALANG_COASTLINE_PATH.ty})`}
                      d={MALANG_COASTLINE_PATH.d}
                      fill="none"
                      stroke="#A6C8D2"
                      strokeWidth="2"
                    />

                    {/* Poligon Kecamatan Interaktif (poligon aktif di-render terakhir agar stroke tidak tertindih) */}
                    {[
                      ...MALANG_DISTRICT_POLYGONS.filter(
                        (poly) => poly.id !== selected.id
                      ),
                      ...MALANG_DISTRICT_POLYGONS.filter(
                        (poly) => poly.id === selected.id
                      ),
                    ].map((poly) => {
                      const info = districtLookup.get(poly.id);
                      const isSelected = poly.id === selected.id;
                      const fill = getPolygonFill(info, activeTab);
                      const activeStroke = getPolygonActiveStroke(
                        info,
                        activeTab
                      );
                      const textColor = getPolygonTextColor(info, activeTab);
                      const metricText =
                        activeTab === "zonasi"
                          ? `${info?.rasioKuotaPersen ?? 0}%`
                          : `${info?.rasioNeracaPersen ?? 0}%`;

                      return (
                        <g
                          key={poly.id}
                          role="button"
                          tabIndex={0}
                          aria-label={`Pilih Kecamatan ${info?.nama ?? poly.label}`}
                          onClick={() => setSelectedId(poly.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedId(poly.id);
                            }
                          }}
                          className="cursor-pointer outline-none"
                        >
                          <path
                            transform={`translate(${poly.tx}, ${poly.ty})`}
                            d={poly.d}
                            fill={fill}
                            stroke={isSelected ? activeStroke : "#FFFBF5"}
                            strokeWidth={isSelected ? 2 : 1.6}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            className="transition-opacity hover:opacity-90"
                          />
                          {isSelected ? (
                            <g>
                              <rect
                                x={poly.labelX - 54}
                                y={poly.labelY - 19}
                                width="108"
                                height="36"
                                rx="8"
                                fill="#11120D"
                              />
                              <text
                                x={poly.labelX}
                                y={poly.labelY - 4}
                                textAnchor="middle"
                                fill="#FFD62F"
                                fontSize="11"
                                fontWeight="700"
                              >
                                {info?.nama ?? poly.label}
                              </text>
                              <text
                                x={poly.labelX}
                                y={poly.labelY + 11}
                                textAnchor="middle"
                                fill="#FFFBF5"
                                fontSize="11"
                                fontWeight="700"
                              >
                                {metricText}
                              </text>
                            </g>
                          ) : (
                            <g className="pointer-events-none">
                              <text
                                x={poly.labelX}
                                y={poly.labelY - 2}
                                textAnchor="middle"
                                fill={textColor}
                                fontSize="10.5"
                                fontWeight="700"
                              >
                                {poly.label}
                              </text>
                              <text
                                x={poly.labelX}
                                y={poly.labelY + 11}
                                textAnchor="middle"
                                fill={textColor}
                                fontSize="10.5"
                                fontWeight="600"
                              >
                                {metricText}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}

                    {/* Sungai Brantas */}
                    <path
                      transform={`translate(${MALANG_RIVER_PATH.tx}, ${MALANG_RIVER_PATH.ty})`}
                      d={MALANG_RIVER_PATH.d}
                      fill="none"
                      stroke="#6BA9BD"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      className="pointer-events-none"
                    />

                    {/* Enklave Kota Batu & Kota Malang */}
                    {MALANG_ENCLAVES.map((enc) => (
                      <g key={enc.name} className="pointer-events-none">
                        <path
                          transform={`translate(${enc.tx}, ${enc.ty})`}
                          d={enc.d}
                          fill="#E7ECE0"
                          stroke="#98A892"
                          strokeWidth="1.1"
                          strokeDasharray="3 3"
                          strokeLinejoin="round"
                        />
                        <text
                          x={enc.labelX}
                          y={enc.labelY}
                          textAnchor="middle"
                          fill="#4B5E46"
                          fontSize="10.5"
                          fontWeight="600"
                        >
                          {enc.name}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                {/* Legenda Warna Bersih Kanan Bawah */}
                <div className="absolute right-3.5 bottom-3.5 z-10 inline-flex items-center gap-4 rounded-full bg-surface/95 px-4 py-1.5 text-xs font-semibold text-ink shadow-card-sm">
                  {activeTab === "zonasi" ? (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                        Aman
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-waspada-accent" />
                        Waspada
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-danger-bright" />
                        Penuh
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-forest" />
                        Surplus
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                        Seimbang
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-danger-bright" />
                        Defisit
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Sidebar Daftar 33 Kecamatan Malang */}
              <aside className="flex flex-col border-t border-divider bg-surface p-3.5 md:border-t-0 md:border-l">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <p className="text-[11px] font-bold tracking-wider text-forest uppercase">
                    33 KECAMATAN MALANG
                  </p>
                  <span className="text-[11px] font-medium text-ink-muted tabular-nums">
                    {sidebarDistricts.length} wilayah
                  </span>
                </div>

                <div className="flex max-h-[430px] flex-col gap-2 overflow-y-auto px-0.5 pt-1.5 pr-1 pb-2">
                  {sidebarDistricts.map((item) => {
                    const isSelected = item.id === selected.id;
                    const tintClass =
                      activeTab === "zonasi"
                        ? item.statusZona === "penuh"
                          ? isSelected
                            ? "bg-[#FADAD3]"
                            : "bg-penuh-bg/75"
                          : item.statusZona === "waspada"
                          ? isSelected
                            ? "bg-[#FCEBA2]"
                            : "bg-waspada-bg/75"
                          : item.hasDataDasar
                          ? isSelected
                            ? "bg-[#D7EAC1]"
                            : "bg-surface-sage/80"
                          : isSelected
                          ? "bg-[#E4E7DA]"
                          : "bg-surface-soft/80"
                        : item.statusNeraca === "defisit"
                        ? isSelected
                          ? "bg-[#FADAD3]"
                          : "bg-penuh-bg/75"
                        : item.statusNeraca === "surplus"
                        ? isSelected
                          ? "bg-[#D7EAC1]"
                          : "bg-aman-bg/80"
                        : isSelected
                        ? "bg-[#E4E7DA]"
                        : "bg-surface-soft/80";

                    const activeStrokeClass =
                      activeTab === "zonasi"
                        ? item.statusZona === "penuh"
                          ? "ring-[1.5px] ring-inset ring-[#A82014]"
                          : item.statusZona === "waspada"
                          ? "ring-[1.5px] ring-inset ring-[#9A7000]"
                          : item.hasDataDasar
                          ? "ring-[1.5px] ring-inset ring-[#2E6B1E]"
                          : "ring-[1.5px] ring-inset ring-[#4B5E46]"
                        : item.statusNeraca === "defisit"
                        ? "ring-[1.5px] ring-inset ring-[#A82014]"
                        : item.statusNeraca === "surplus"
                        ? "ring-[1.5px] ring-inset ring-[#2E6B1E]"
                        : "ring-[1.5px] ring-inset ring-[#4B5E46]";

                    const metricValue =
                      activeTab === "zonasi"
                        ? item.hasDataDasar
                          ? `${item.rasioKuotaPersen}%`
                          : "—"
                        : item.hasDataDasar
                        ? `${item.rasioNeracaPersen}%`
                        : "—";

                    const metricTextColor =
                      activeTab === "zonasi"
                        ? item.statusZona === "penuh"
                          ? "text-penuh-text"
                          : item.statusZona === "waspada"
                          ? "text-waspada-text"
                          : "text-forest"
                        : item.statusNeraca === "defisit"
                        ? "text-penuh-text"
                        : "text-forest";

                    const statusShort =
                      activeTab === "zonasi"
                        ? item.statusZona === "penuh"
                          ? "Kuota Penuh"
                          : item.statusZona === "waspada"
                          ? "Waspada"
                          : item.hasDataDasar
                          ? "Aman"
                          : "Belum Tersedia"
                        : item.statusNeraca === "defisit"
                        ? "Defisit"
                        : item.statusNeraca === "surplus"
                        ? "Surplus"
                        : item.hasDataDasar
                        ? "Seimbang"
                        : "Belum Tersedia";

                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedId(item.id)}
                        className={[
                          "flex min-h-12 w-full items-center justify-between gap-2 rounded-[14px] px-3 py-2.5 text-left transition-all outline-none focus:outline-none focus-visible:outline-none cursor-pointer",
                          tintClass,
                          isSelected
                            ? `${activeStrokeClass} shadow-sm`
                            : "hover:brightness-[0.97]",
                        ].join(" ")}
                      >
                        <div className="min-w-0">
                          <p
                            className="truncate text-[13px] font-bold text-ink"
                            title={item.nama}
                          >
                            {item.nama}
                          </p>
                          <p className="truncate text-[11px] text-ink-muted tabular-nums">
                            {item.kodePos}, {statusShort}
                          </p>
                        </div>
                        <span
                          className={[
                            "shrink-0 text-[13px] font-bold tabular-nums",
                            metricTextColor,
                          ].join(" ")}
                        >
                          {metricValue}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </aside>
            </div>

            {/* Footer Lokasi Terpilih Rapi Tanpa Overlap Teks + Salin Lokasi */}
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

          {/* Kolom Kanan (4 kolom): Panel Detail Wilayah / Neraca Pangan */}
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
                    <StatusBadge tone={zonaBadge.tone}>
                      {zonaBadge.label}
                    </StatusBadge>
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
                        {selected.hasDataDasar
                          ? `${selected.terverifikasiHa} ha`
                          : "—"}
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
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {alt.detail}
                          </p>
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
                      {[
                        { id: "kepanjen", label: "Kepanjen 74%" },
                        { id: "lawang", label: "Lawang 78%" },
                        { id: "singosari", label: "Singosari 81%" },
                      ].map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setSelectedId(chip.id)}
                          className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-penuh-text shadow-card-sm hover:bg-surface-soft cursor-pointer tabular-nums"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[14px] bg-aman-soft p-3.5">
                    <p className="text-xs font-bold text-forest">
                      Penyangga Surplus
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[
                        { id: "pujon", label: "Pujon 142%" },
                        { id: "gondanglegi", label: "Gondanglegi 135%" },
                        { id: "poncokusumo", label: "Poncokusumo 128%" },
                      ].map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setSelectedId(chip.id)}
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
        </div>
      </div>

      {/* Toast Sukses Salin Lokasi */}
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
