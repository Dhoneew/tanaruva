import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  CompositionDonutCard,
  MonthlyBarChartCard,
  ScoreGaugeCard,
} from "@/components/dasbor/DasborCharts";
import {
  CountUp,
  KpiLift,
  Land,
  RiseTitle,
  StaggerRow,
} from "@/components/motion/TanaruvaMotion";
import {
  DashboardSkeleton,
  StatusBadge,
  buttonVariants,
} from "@/components/ui";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Ketahanan Pangan Kab. Malang — Dasbor Pemantau",
  description:
    "Pantau neraca pangan 33 kecamatan, antrean verifikasi PPL, kuota aman, dan saran penyaluran surplus.",
};

const SARAN_PENYALURAN_LIST = [
  {
    judul: "Bawang Merah: Pujon +380 t -> Kepanjen -95 t",
    meta: "Saran alokasi 95 ton, 34 km",
    status: "Prioritas Defisit",
    tone: "penuh-solid" as const,
  },
  {
    judul: "Cabai Rawit: Poncokusumo +210 t -> Singosari -48 t",
    meta: "Saran alokasi 45 ton, 28 km",
    status: "Setujui Saran",
    tone: "lime" as const,
  },
  {
    judul: "Tomat: Pujon +160 t -> Lawang -62 t",
    meta: "Saran alokasi 55 ton, 31 km",
    status: "Catat Arahan",
    tone: "aman" as const,
  },
  {
    judul: "Kuota Cabai Rawit Poncokusumo, 364 / 350 ha",
    meta: "Batas aman terlampaui (104%)",
    status: "Tinjau Kuota",
    tone: "waspada" as const,
  },
] as const;

const LUAS_AKTIF_BARS = [
  { month: "Jan", pct: 54 },
  { month: "Feb", pct: 60 },
  { month: "Mar", pct: 66 },
  { month: "Apr", pct: 62 },
  { month: "Mei", pct: 70 },
  { month: "Jun", pct: 74 },
  { month: "Jul", pct: 72 },
  { month: "Agu", pct: 76 },
  { month: "Sep", pct: 74 },
  { month: "Okt", pct: 86, isHighlight: true },
  { month: "Nov", pct: 84, isForecast: true },
  { month: "Des", pct: 88, isForecast: true },
];

async function DasborPemantauContent() {
  const session = await requireRole(["pemantau"]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header Dasbor Pemantau */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <RiseTitle
              text="Ketahanan Pangan Kab. Malang"
              as="h1"
              className="font-display text-2xl font-bold text-ink sm:text-[32px]"
            />
            <StatusBadge tone="lime" size="sm">
              33 kecamatan terpantau
            </StatusBadge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Desember 2026 · {session.profile.nama}, {session.profile.organisasi}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dasbor/pemantau/kuota-aman"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Atur Kuota Aman
          </Link>
          <Link
            href="/dasbor/pemantau/verifikasi"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            Buka 14 Verifikasi
          </Link>
        </div>
      </div>

      {/* 4 Kartu KPI Ketahanan Pangan */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiLift
          index={0}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-sage/85 p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Total Luas Tanam Aktif
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={18420} decimals={0} suffix=" ha" delay={0.08} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="aman" size="sm">
              +8,4%
            </StatusBadge>
            <span className="text-ink-muted">33 kecamatan</span>
          </div>
          <Link
            href="/dasbor/pemantau/peta"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Buka peta pangan <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={1}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-lime-soft/80 p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Kecamatan Surplus Pangan
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={11} decimals={0} suffix=" Kec." delay={0.14} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="aman" size="sm">
              +2 kec.
            </StatusBadge>
            <span className="text-ink-muted">siap disalurkan</span>
          </div>
          <Link
            href="/dasbor/pemantau/peta"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Lihat saran penyaluran <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={2}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-waspada-soft p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Rasio Laporan Terverifikasi
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={82.4} decimals={1} suffix="%" delay={0.18} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="waspada" size="sm">
              14 antrean
            </StatusBadge>
            <span className="text-ink-muted">menunggu PPL</span>
          </div>
          <Link
            href="/dasbor/pemantau/verifikasi"
            className="inline-flex items-center gap-1 text-xs font-bold text-waspada-text hover:underline"
          >
            Buka antrean verifikasi <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={3}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-penuh-bg p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-penuh-text">
            Kecamatan Berisiko Defisit
          </p>
          <p className="font-display text-3xl font-bold text-penuh-text tabular-nums">
            <CountUp value={5} decimals={0} suffix=" Kec." delay={0.22} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="penuh" size="sm">
              Kritis
            </StatusBadge>
            <span className="text-penuh-text">Kepanjen -95 t</span>
          </div>
          <Link
            href="/dasbor/pemantau/kuota-aman"
            className="inline-flex items-center gap-1 text-xs font-bold text-penuh-text hover:underline"
          >
            Tinjau batas kuota <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>
      </section>

      {/* Baris Grafik: Indeks Ketahanan Pangan (Gauge) + Luas Tanam Aktif Bulanan */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={4} className="lg:col-span-5">
          <ScoreGaugeCard
            title="Indeks Ketahanan Pangan Malang"
            score={82}
            delta="+3"
            caption="indeks ketahanan pangan"
            headline="Stok kabupaten aman, 5 wilayah butuh alokasi"
            description="Surplus Pujon +380 t dan Gondanglegi +640 t cukup menutup defisit Bawang Merah Kepanjen."
            ctaLabel="Atur kuota aman wilayah"
            ctaHref="/dasbor/pemantau/kuota-aman"
          />
        </Land>
        <Land index={5} className="lg:col-span-7">
          <MonthlyBarChartCard
            title="Luas Tanam Aktif Bulanan"
            subtitle="18.420 ha per Oktober 2026"
            averageLabel="rata 16,1k ha"
            highlightMonth="Okt 2026"
            highlightMetricLabel="Luas Aktif"
            highlightValue="18.420 ha"
            highlightDeltaLabel="Surplus"
            highlightDelta="+14,2%"
            bars={LUAS_AKTIF_BARS}
          />
        </Land>
      </div>

      {/* Baris Bawah: List 3-Kolom Anti-Zigzag + Status 33 Kecamatan Donut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={6} className="lg:col-span-8">
          <section className="rounded-[24px] bg-surface p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                Saran Penyaluran Surplus Antarwilayah
              </h2>
              <span className="text-xs font-medium text-ink-muted">
                Saran kebijakan, bukan perintah pengiriman otomatis
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {SARAN_PENYALURAN_LIST.map((row, idx) => (
                <StaggerRow
                  key={row.judul}
                  index={idx}
                  baseDelay={0.28}
                  className="grid grid-cols-1 items-center gap-2.5 rounded-[14px] bg-surface-soft px-4 py-3.5 md:grid-cols-[290px_1fr_144px] md:gap-4"
                >
                  <p
                    className="truncate text-sm font-bold text-ink"
                    title={row.judul}
                  >
                    {row.judul}
                  </p>
                  <p className="truncate text-sm text-ink-muted tabular-nums">
                    {row.meta}
                  </p>
                  <div className="flex md:justify-end">
                    <StatusBadge tone={row.tone} fixedWidth>
                      {row.status}
                    </StatusBadge>
                  </div>
                </StaggerRow>
              ))}
            </div>
          </section>
        </Land>

        <Land index={7} className="lg:col-span-4">
          <CompositionDonutCard
            title="Status 33 Kecamatan Malang"
            headline="33 Kec."
            subtitle="28 wilayah aman & surplus"
            centerValue="85%"
            centerLabel="Aman"
            segments={[
              {
                label: "Seimbang 90–110%",
                value: "17 Kec.",
                pct: 52,
                color: "#1E4D16",
              },
              {
                label: "Surplus >110%",
                value: "11 Kec.",
                pct: 33,
                color: "#BFD931",
              },
              {
                label: "Defisit <90%",
                value: "5 Kec.",
                pct: 15,
                color: "#C42B1C",
              },
            ]}
          />
        </Land>
      </div>
    </div>
  );
}

export default function DasborPemantauPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DasborPemantauContent />
    </Suspense>
  );
}
