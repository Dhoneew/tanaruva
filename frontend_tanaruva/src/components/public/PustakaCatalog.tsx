"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  Button,
  IconPustakaTani,
  StatusBadge,
  TanaruvaSelect,
  buttonVariants,
} from "@/components/ui";
import {
  KATEGORI_PUSTAKA,
  PANDUAN_PUSTAKA_TANI,
  type PanduanPustaka,
} from "@/lib/public-data";

interface PustakaCatalogProps {
  guides?: PanduanPustaka[];
}

export function PustakaCatalog({
  guides = PANDUAN_PUSTAKA_TANI,
}: PustakaCatalogProps) {
  const [search, setSearch] = React.useState("");
  const [selectedKategori, setSelectedKategori] = React.useState<string>("Semua");
  const [selectedKomoditas, setSelectedKomoditas] =
    React.useState<string>("Semua");

  const items = guides.length > 0 ? guides : PANDUAN_PUSTAKA_TANI;

  const komoditasList = React.useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((p) => p.komoditas)))],
    [items]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item: PanduanPustaka) => {
      const matchKat =
        selectedKategori === "Semua" || item.kategori === selectedKategori;
      const matchKom =
        selectedKomoditas === "Semua" || item.komoditas === selectedKomoditas;
      const matchSearch =
        q.length === 0 ||
        item.judul.toLowerCase().includes(q) ||
        item.ringkasan.toLowerCase().includes(q) ||
        item.komoditas.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q);
      return matchKat && matchKom && matchSearch;
    });
  }, [search, selectedKategori, selectedKomoditas, items]);

  const resetFilters = () => {
    setSearch("");
    setSelectedKategori("Semua");
    setSelectedKomoditas("Semua");
  };

  return (
    <section className="mx-auto flex w-full max-w-[1360px] flex-col gap-6 px-4 py-8 sm:px-8 sm:py-10">
      {/* Header Pustaka Tani */}
      <div className="flex flex-col items-start gap-3">
        <StatusBadge tone="lime" size="sm">
          PANDUAN PERTANIAN TERVALIDASI
        </StatusBadge>
        <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-[40px]">
          Pustaka Tani Kabupaten Malang
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Panduan budidaya, pengendalian hama, dan pascapanen yang dapat dibaca
          langsung di web tanpa perlu mengunduh berkas terpisah.
        </p>
      </div>

      {/* Baris Pencarian & Filter */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex flex-1 items-center">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 h-4 w-4 text-ink-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari panduan budidaya, pemupukan, atau pascapanen..."
            className="min-h-12 w-full rounded-full bg-surface pr-5 pl-11 text-sm text-ink placeholder:text-ink-muted shadow-card-sm focus:outline-2 focus:outline-forest"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex min-h-12 items-center gap-2 rounded-full bg-surface px-4 text-sm shadow-card-sm">
            <span className="text-xs font-medium text-ink-muted">
              Pilih Komoditas:
            </span>
            <TanaruvaSelect
              variant="inline"
              ariaLabel="Filter Komoditas"
              value={selectedKomoditas}
              onChange={setSelectedKomoditas}
              menuMinWidth={210}
              options={komoditasList.map((kom) => ({
                value: kom,
                label: kom,
              }))}
            />
          </div>

          <div className="inline-flex min-h-12 items-center gap-2 rounded-full bg-surface px-4 text-sm shadow-card-sm">
            <span className="text-xs font-medium text-ink-muted">
              Kategori:
            </span>
            <TanaruvaSelect
              variant="inline"
              ariaLabel="Filter Kategori"
              value={selectedKategori}
              onChange={setSelectedKategori}
              menuMinWidth={200}
              options={KATEGORI_PUSTAKA.map((kat) => ({
                value: kat,
                label: kat,
              }))}
            />
          </div>
        </div>
      </div>

      {/* 8 Chip Kategori Cepat */}
      <div className="flex flex-wrap items-center gap-2">
        {KATEGORI_PUSTAKA.map((kat) => {
          const active = selectedKategori === kat;
          return (
            <button
              key={kat}
              type="button"
              onClick={() => setSelectedKategori(kat)}
              className={[
                "inline-flex min-h-10 items-center rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer",
                active
                  ? "bg-ink text-surface"
                  : "bg-surface text-ink shadow-card-sm hover:bg-surface-soft",
              ].join(" ")}
            >
              {kat === "Semua" ? `Semua (${items.length})` : kat}
            </button>
          );
        })}
      </div>

      {/* Grid Kartu Panduan atau Empty State */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[24px] bg-surface p-8 shadow-card">
          <IconPustakaTani size={48} />
          <StatusBadge tone="aman" size="sm">
            PENCARIAN KOSONG
          </StatusBadge>
          <h2 className="font-display text-xl font-bold text-ink">
            Panduan yang Anda cari belum ditemukan.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Coba gunakan kata kunci lain seperti kubis, bawang merah, cabai
            rawit, atau tampilkan seluruh kategori panduan.
          </p>
          <Button variant="primary" size="md" onClick={resetFilters}>
            Tampilkan Semua Panduan
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((guide) => (
            <article
              key={guide.slug}
              className="flex flex-col justify-between gap-4 rounded-[24px] bg-surface p-4 shadow-card transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex flex-col gap-3.5">
                <div className="relative h-48 w-full overflow-hidden rounded-[16px] bg-surface-sage">
                  <Image
                    src={guide.gambar}
                    alt={guide.judul}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 410px"
                    className="object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-bold tracking-wide text-ink shadow-card-sm">
                    {guide.badgeLabel}
                  </span>
                  <span className="absolute bottom-3 left-3 rounded-full bg-forest/95 px-3 py-1 text-[11px] font-semibold text-ink-on-dark">
                    {guide.waktuBaca}
                  </span>
                </div>

                <div className="flex flex-col gap-2 px-1">
                  <h2 className="line-clamp-2 font-display text-xl font-bold leading-snug text-ink">
                    {guide.judul}
                  </h2>
                  <p className="line-clamp-2 text-sm leading-relaxed text-ink-muted">
                    {guide.ringkasan}
                  </p>
                </div>
              </div>

              <div className="px-1 pt-1">
                <Link
                  href={`/pustaka-tani/${guide.slug}`}
                  className={buttonVariants({
                    variant: "primary",
                    size: "md",
                    fullWidth: true,
                  })}
                >
                  Baca Panduan
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
