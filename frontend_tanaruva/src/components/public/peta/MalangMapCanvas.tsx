"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import {
  MALANG_COASTLINE_PATH,
  MALANG_DISTRICT_POLYGONS,
  MALANG_ENCLAVES,
  MALANG_OCEAN_PATH,
  MALANG_RIVER_PATH,
} from "@/lib/malang-map-paths";
import type { KecamatanPanganData } from "@/lib/public-data";
import {
  getPolygonActiveStroke,
  getPolygonFill,
  getPolygonTextColor,
  type PetaTab,
} from "./peta-helpers";

interface MalangMapCanvasProps {
  selected: KecamatanPanganData;
  activeTab: PetaTab;
  zoom: number;
  districtLookup: Map<string, KecamatanPanganData>;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSelectDistrict: (id: string) => void;
}

export function MalangMapCanvas({
  selected,
  activeTab,
  zoom,
  districtLookup,
  onZoomIn,
  onZoomOut,
  onSelectDistrict,
}: MalangMapCanvasProps) {
  const orderedPolygons = React.useMemo(
    () => [
      ...MALANG_DISTRICT_POLYGONS.filter((poly) => poly.id !== selected.id),
      ...MALANG_DISTRICT_POLYGONS.filter((poly) => poly.id === selected.id),
    ],
    [selected.id]
  );

  return (
    <div className="relative min-h-[420px] overflow-hidden bg-[#F3F7EC] sm:min-h-[500px]">
      {/* Pil Status Wilayah Aktif Kiri Atas */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 rounded-full bg-surface/95 px-3.5 py-1.5 text-xs shadow-card-sm">
        <span className="font-bold text-ink">Kec. {selected.nama}</span>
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
          onClick={onZoomIn}
          className="flex h-10 w-10 items-center justify-center border-b border-divider text-ink hover:bg-surface-soft cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Perkecil peta"
          onClick={onZoomOut}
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

          {orderedPolygons.map((poly) => {
            const info = districtLookup.get(poly.id);
            const isSelected = poly.id === selected.id;
            const fill = getPolygonFill(info, activeTab);
            const activeStroke = getPolygonActiveStroke(info, activeTab);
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
                onClick={() => onSelectDistrict(poly.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectDistrict(poly.id);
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

          <path
            transform={`translate(${MALANG_RIVER_PATH.tx}, ${MALANG_RIVER_PATH.ty})`}
            d={MALANG_RIVER_PATH.d}
            fill="none"
            stroke="#6BA9BD"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="pointer-events-none"
          />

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
  );
}
