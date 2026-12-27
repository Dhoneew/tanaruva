"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  Button,
  IconPetaPangan,
  StatusBadge,
  type StatusBadgeTone,
  buttonVariants,
} from "@/components/ui";
import { KECAMATAN_MALANG_33, type KecamatanPanganData } from "@/lib/public-data";

type FilterStatus = "semua" | "penuh" | "waspada" | "aman" | "netral";

interface TabelWilayahMalangProps {
  kecamatanList?: KecamatanPanganData[];
  onBackToMap?: () => void;
}

const ZONE_BADGE_MAP: Record<
  KecamatanPanganData["statusZona"],
  { label: string; tone: StatusBadgeTone; ratioColor: string }
> = {
  penuh: {
    label: "Merah Penuh",
    tone: "penuh",
    ratioColor: "text-penuh-text font-bold",
  },
  waspada: {
    label: "Kuning Waspada",
    tone: "waspada",
    ratioColor: "text-waspada-text font-bold",
  },
  aman: {
    label: "Hijau Aman",
    tone: "aman",
    ratioColor: "text-forest font-bold",
  },
  netral: {
    label: "Data Belum Tersedia",
    tone: "netral",
    ratioColor: "text-ink-muted font-medium",
  },
};

export function TabelWilayahMalang({
  kecamatanList = KECAMATAN_MALANG_33,
  onBackToMap,
}: TabelWilayahMalangProps) {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<FilterStatus>("semua");

  const districts =
    kecamatanList.length > 0 ? kecamatanList : KECAMATAN_MALANG_33;

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts.filter((item) => {
      const matchStatus =
        statusFilter === "semua" ? true : item.statusZona === statusFilter;
      const matchQuery =
        q.length === 0 ||
        item.nama.toLowerCase().includes(q) ||
        item.kodePos.includes(q) ||
        item.komoditasUtama.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [query, statusFilter, districts]);

  return (
    <section className="mx-auto flex w-full max-w-[1360px] flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header Bar Mode Tabel */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <IconPetaPangan size={44} className="shrink-0" />
          <div>
            <h1 className="font-display text-2xl font-bold text-ink sm:text-[28px]">
              Daftar Kuota 33 Kecamatan Kab. Malang
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Mode tabel hemat kuota. Wilayah tanpa data dasar ditandai kosong.
            </p>
          </div>
        </div>

        {onBackToMap ? (
          <Button variant="secondary" size="md" onClick={onBackToMap}>
            Kembali ke Mode Peta
          </Button>
        ) : (
          <Link
            href="/peta-pangan"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Kembali ke Mode Peta
          </Link>
        )}
      </div>

      {/* Bar Pencarian & Filter Status */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <label className="relative flex w-full items-center sm:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 h-4 w-4 text-ink-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kecamatan, kode pos, atau komoditas..."
            className="min-h-11 w-full rounded-full bg-surface pr-4 pl-11 text-sm text-ink placeholder:text-ink-muted shadow-card-sm focus:outline-2 focus:outline-forest"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["semua", "Semua 33"],
              ["penuh", "Merah Penuh"],
              ["waspada", "Kuning Waspada"],
              ["aman", "Hijau Aman"],
              ["netral", "Belum Tersedia"],
            ] as const
          ).map(([key, label]) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={[
                  "inline-flex min-h-10 items-center rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer",
                  active
                    ? "bg-ink text-surface"
                    : "bg-surface text-ink shadow-card-sm hover:bg-surface-soft",
                ].join(" ")}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Kartu Tabel Borderless Lurus Vertikal */}
      <div className="overflow-hidden rounded-[24px] bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="bg-forest text-xs font-bold tracking-wider text-ink-on-dark uppercase">
                <th className="w-[220px] px-6 py-4">Kecamatan</th>
                <th className="w-[200px] px-5 py-4">Komoditas Pilot</th>
                <th className="w-[220px] px-5 py-4">Verifikasi Lahan</th>
                <th className="w-[200px] px-5 py-4">Kuota Aman &amp; Rasio</th>
                <th className="w-[180px] px-6 py-4 text-right">Status Zona</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-sm text-ink-muted"
                  >
                    Tidak ada kecamatan yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => {
                  const badge = ZONE_BADGE_MAP[row.statusZona];
                  const rowBg = idx % 2 === 0 ? "bg-surface" : "bg-surface-row";
                  return (
                    <tr
                      key={row.id}
                      className={[
                        rowBg,
                        "transition-colors hover:bg-surface-sage/70",
                      ].join(" ")}
                    >
                      <td className="px-6 py-4">
                        <Link
                          href={`/peta-pangan?kecamatan=${row.id}`}
                          className="block truncate text-sm font-bold text-ink hover:text-forest hover:underline"
                          title={`Kec. ${row.nama} (${row.kodePos})`}
                        >
                          Kec. {row.nama}
                        </Link>
                        <span className="text-xs text-ink-muted tabular-nums">
                          {row.kodePos} · {row.klaster}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-ink">
                        {row.komoditasUtama}
                      </td>

                      <td className="px-5 py-4 text-[13px] text-ink-muted tabular-nums">
                        {row.hasDataDasar
                          ? `${row.terverifikasiHa} ha sah, ${row.menungguVerifikasiHa} ha tunggu`
                          : "Data dasar belum tersedia"}
                      </td>

                      <td
                        className={[
                          "px-5 py-4 text-sm tabular-nums",
                          badge.ratioColor,
                        ].join(" ")}
                      >
                        {row.hasDataDasar
                          ? `${row.luasAktifHa.toLocaleString("id-ID")} / ${row.kuotaAmanHa.toLocaleString("id-ID")} ha, ${row.rasioKuotaPersen}%`
                          : "Menunggu kalibrasi BPS"}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <StatusBadge tone={badge.tone} fixedWidth>
                          {badge.label}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
