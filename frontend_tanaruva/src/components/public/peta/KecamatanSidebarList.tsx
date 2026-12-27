"use client";

import type { KecamatanPanganData } from "@/lib/public-data";
import { getSidebarRowPresentation, type PetaTab } from "./peta-helpers";

interface KecamatanSidebarListProps {
  districts: KecamatanPanganData[];
  selectedId: string;
  activeTab: PetaTab;
  onSelect: (id: string) => void;
}

export function KecamatanSidebarList({
  districts,
  selectedId,
  activeTab,
  onSelect,
}: KecamatanSidebarListProps) {
  return (
    <aside className="flex flex-col border-t border-divider bg-surface p-3.5 md:border-t-0 md:border-l">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <p className="text-[11px] font-bold tracking-wider text-forest uppercase">
          33 KECAMATAN MALANG
        </p>
        <span className="text-[11px] font-medium text-ink-muted tabular-nums">
          {districts.length} wilayah
        </span>
      </div>

      <div className="flex max-h-[430px] flex-col gap-2 overflow-y-auto px-0.5 pt-1.5 pr-1 pb-2">
        {districts.map((item) => {
          const isSelected = item.id === selectedId;
          const row = getSidebarRowPresentation(item, activeTab, isSelected);

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(item.id)}
              className={[
                "flex min-h-12 w-full items-center justify-between gap-2 rounded-[14px] px-3 py-2.5 text-left transition-all outline-none focus:outline-none focus-visible:outline-none cursor-pointer",
                row.tintClass,
                isSelected
                  ? `${row.activeStrokeClass} shadow-sm`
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
                  {item.kodePos}, {row.statusShort}
                </p>
              </div>
              <span
                className={[
                  "shrink-0 text-[13px] font-bold tabular-nums",
                  row.metricTextColor,
                ].join(" ")}
              >
                {row.metricValue}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
