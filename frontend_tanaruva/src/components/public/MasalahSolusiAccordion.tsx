"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import {
  DarkPanelReveal,
  SplitHeading,
  PUBLIC_EASE,
  PUBLIC_EASE_OUT,
} from "@/components/motion/PublicMotion";

interface SolusiItem {
  nomor: string;
  judul: string;
  masalah: string;
  solusi: string;
  gambar: string;
  alt: string;
}

const SOLUSI_ITEMS: SolusiItem[] = [
  {
    nomor: "01",
    judul: "Perencanaan tanam berbasis kuota wilayah",
    masalah:
      "Penanaman serempak tanpa acuan luas wilayah kerap memicu kelebihan pasokan dan jatuhnya harga panen.",
    solusi:
      "Petani melihat kuota aman per kecamatan sebelum menanam agar panen tidak berlebih.",
    gambar: "/images/solusi-kuota.jpg",
    alt: "Petani memeriksa rencana komoditas di lahan Kabupaten Malang",
  },
  {
    nomor: "02",
    judul: "Keterhubungan petani dan mitra serap sejak pratanam",
    masalah:
      "Hasil panen sering belum terserap tepat waktu karena pembeli dan petani baru bertemu sesaat sebelum panen.",
    solusi:
      "Kebutuhan mitra dan jadwal panen petani ditampilkan terbuka sejak pratanam.",
    gambar: "/images/solusi-mitra.jpg",
    alt: "Proses penjemputan dan sortasi hasil panen bersama mitra serap",
  },
  {
    nomor: "03",
    judul: "Pemantauan kondisi pangan antarwilayah 33 kecamatan",
    masalah:
      "Surplus di satu kecamatan dan defisit di kecamatan lain sering terlambat terpetakan dalam satu tampilan.",
    solusi:
      "Perbandingan produksi dan konsumsi per kecamatan memetakan surplus dan defisit lebih cepat.",
    gambar: "/images/solusi-neraca.jpg",
    alt: "Hamparan kawasan pertanian 33 kecamatan di Kabupaten Malang",
  },
];

/**
 * Accordion 01–03 anti-zigzag di dalam panel hijau tua (#1E4D16).
 * Mengembang halus saat masuk layar (DarkPanelReveal) dengan transisi akordeon CSS grid-rows.
 */
export function MasalahSolusiAccordion() {
  const [openNomor, setOpenNomor] = React.useState<string>("01");

  return (
    <section
      id="cara-kerja"
      className="mx-auto w-full max-w-[1360px] overflow-x-clip px-3 py-10 sm:px-6 sm:py-14"
    >
      <DarkPanelReveal className="rounded-[28px] bg-forest px-6 py-10 text-ink-on-dark shadow-card sm:px-12 sm:py-14">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-wider text-lime uppercase">
            PERMASALAHAN DAN SOLUSI TANARUVA
          </p>
          <SplitHeading
            text="Masalah nyata di lapangan, dijawab dengan data wilayah."
            as="h2"
            className="mt-3 font-display text-3xl font-bold leading-tight text-ink-on-dark sm:text-[42px] sm:leading-[1.12]"
          />
        </div>

        <div className="mt-8 flex flex-col divide-y divide-surface/15 border-t border-surface/15">
          {SOLUSI_ITEMS.map((item) => {
            const isOpen = openNomor === item.nomor;
            return (
              <div key={item.nomor} className="py-5 sm:py-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenNomor((prev) =>
                      prev === item.nomor ? "" : item.nomor
                    )
                  }
                  className="group grid w-full grid-cols-[44px_1fr_36px] items-center gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
                >
                  <span className="font-display text-xl font-bold text-lime tabular-nums">
                    {item.nomor}
                  </span>
                  <span className="font-display text-lg font-bold text-ink-on-dark transition-colors duration-300 group-hover:text-lime sm:text-2xl">
                    {item.judul}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.45, ease: PUBLIC_EASE }}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest-deep text-lime"
                  >
                    <ChevronDown className="h-5 w-5" aria-hidden="true" />
                  </motion.span>
                </button>

                <div
                  className={[
                    "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.7,0,0.2,1)]",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  ].join(" ")}
                >
                  <div className="min-h-0 overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{
                        opacity: isOpen ? 1 : 0,
                        y: isOpen ? 0 : -8,
                      }}
                      transition={{ duration: 0.36, ease: PUBLIC_EASE_OUT }}
                      className="mt-4 grid grid-cols-1 gap-6 pl-0 sm:grid-cols-12 sm:items-center sm:pl-[60px]"
                    >
                      <div className="flex flex-col gap-3 sm:col-span-7">
                        <div className="rounded-[16px] bg-forest-deep p-4">
                          <p className="text-xs font-bold tracking-wide text-lime uppercase">
                            Tantangan di Lapangan
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-ink-on-dark-muted">
                            {item.masalah}
                          </p>
                        </div>
                        <p className="text-base leading-relaxed font-medium text-ink-on-dark">
                          {item.solusi}
                        </p>
                      </div>

                      <div className="relative h-48 overflow-hidden rounded-[20px] bg-forest-deep sm:col-span-5 sm:h-52">
                        <Image
                          src={item.gambar}
                          alt={item.alt}
                          fill
                          sizes="(max-width: 640px) 100vw, 420px"
                          className="object-cover"
                        />
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </DarkPanelReveal>
    </section>
  );
}
