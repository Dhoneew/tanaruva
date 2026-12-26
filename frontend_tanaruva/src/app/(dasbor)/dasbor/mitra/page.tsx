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
  title: "Dasbor Mitra Serap",
  description:
    "Pantau penawaran panen siap serap, kebutuhan pratanam aktif, dan pelacakan kesepakatan dengan petani Kabupaten Malang.",
};

const PENAWARAN_SIAP_SERAP = [
  {
    judul: "Kentang Granola Grade A · Pak Slamet (Pujon)",
    meta: "3,5 ton, Rp16.500/kg · Panen 18 Feb 2027",
    status: "Siap Ditawar",
    tone: "lime" as const,
  },
  {
    judul: "Kubis Dataran Tinggi · Gapoktan Tani Maju",
    meta: "14,0 ton, Rp13.094/kg · Panen 25 Feb 2027",
    status: "Zona Hijau",
    tone: "aman" as const,
  },
  {
    judul: "Bawang Merah Bauji · Kelompok Tani Dau",
    meta: "2,2 ton, Rp26.400/kg · Panen 12 Jan 2027",
    status: "Menunggu Respon",
    tone: "waspada" as const,
  },
  {
    judul: "Tomat Rotasi Grade A · Petani Wajak",
    meta: "4,8 ton, Rp13.993/kg · Panen 28 Jan 2027",
    status: "Terverifikasi PPL",
    tone: "aman" as const,
  },
] as const;

const SERAPAN_BARS = [
  { month: "Jan", pct: 40 },
  { month: "Feb", pct: 46 },
  { month: "Mar", pct: 52 },
  { month: "Apr", pct: 48 },
  { month: "Mei", pct: 60 },
  { month: "Jun", pct: 68 },
  { month: "Jul", pct: 64 },
  { month: "Agu", pct: 72 },
  { month: "Sep", pct: 70 },
  { month: "Okt", pct: 88, isHighlight: true },
  { month: "Nov", pct: 80, isForecast: true },
  { month: "Des", pct: 92, isForecast: true },
];

async function DasborMitraContent() {
  const session = await requireRole(["mitra_serap"]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <RiseTitle
              text="Dasbor Mitra Serap"
              as="h1"
              className="font-display text-2xl font-bold text-ink sm:text-[32px]"
            />
            <StatusBadge tone="aman" size="sm">
              {session.profile.badgeVerifikasi}
            </StatusBadge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {session.profile.nama} · {session.profile.wilayah} · Desember 2026
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dasbor/mitra/kesepakatan"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Lacak Kesepakatan
          </Link>
          <Link
            href="/dasbor/mitra/kebutuhan"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            + Pasang Kebutuhan Pratanam
          </Link>
        </div>
      </div>

      {/* 4 Kartu KPI Mitra */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiLift
          index={0}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-sage/85 p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Kebutuhan Pratanam Aktif
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={77} decimals={0} suffix=" ton" delay={0.08} />
          </p>
          <Link
            href="/dasbor/mitra/kebutuhan"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Kelola kebutuhan <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={1}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-lime-soft/80 p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Penawaran Siap Serap
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={18} decimals={0} suffix=" lot" delay={0.14} />
          </p>
          <Link
            href="/dasbor/mitra/peta"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Cek sebaran panen <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={2}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-waspada-soft p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Kesepakatan Diterima
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={1} decimals={0} suffix=" aktif" delay={0.18} />
          </p>
          <Link
            href="/dasbor/mitra/kesepakatan"
            className="inline-flex items-center gap-1 text-xs font-bold text-waspada-text hover:underline"
          >
            Pantau serah terima <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={3}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-surface p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Realisasi Serapan 2026
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={142} decimals={0} suffix=" ton" delay={0.22} />
          </p>
          <Link
            href="/dasbor/mitra/profil"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Profil usaha <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>
      </section>

      {/* Grafik Gauge & Volume Serapan Bulanan */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={4} className="lg:col-span-5">
          <ScoreGaugeCard
            title="Indeks Pemenuhan Pasokan"
            score={88}
            delta="+4"
            caption="pemenuhan target pratanam"
            headline="Pasokan Kentang & Kubis Pujon terjaga"
            description="42 ton Kubis dan 35 ton Kentang di lereng Pujon cocok dengan jadwal pengadaan kuartal I."
            ctaLabel="Atur kebutuhan pratanam"
            ctaHref="/dasbor/mitra/kebutuhan"
          />
        </Land>
        <Land index={5} className="lg:col-span-7">
          <MonthlyBarChartCard
            title="Volume Serapan Bulanan"
            subtitle="142 ton sepanjang 2026"
            averageLabel="rata 11,8 t"
            highlightMonth="Okt 2026"
            highlightMetricLabel="Realisasi Serapan"
            highlightValue="16,4 ton"
            highlightDeltaLabel="vs tahun lalu"
            highlightDelta="+14,6%"
            bars={SERAPAN_BARS}
          />
        </Land>
      </div>

      {/* List 3-Kolom Anti-Zigzag: Penawaran Panen Siap Serap + Donut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={6} className="lg:col-span-8">
          <section className="rounded-[24px] bg-surface p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                Penawaran Panen Siap Serap
              </h2>
              <Link
                href="/dasbor/mitra/kesepakatan"
                className="text-xs font-bold text-forest hover:underline"
              >
                Kelola semua tawaran
              </Link>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {PENAWARAN_SIAP_SERAP.map((row, idx) => (
                <StaggerRow
                  key={row.judul}
                  index={idx}
                  baseDelay={0.28}
                  className="grid grid-cols-1 items-center gap-2.5 rounded-[14px] bg-surface-soft px-4 py-3.5 md:grid-cols-[270px_1fr_148px] md:gap-4"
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
            title="Komposisi Serapan Mitra"
            headline="77 ton"
            subtitle="3 komoditas target aktif"
            centerValue="55%"
            centerLabel="Kubis"
            segments={[
              {
                label: "Kubis Dataran Tinggi",
                value: "42 ton",
                pct: 55,
                color: "#1E4D16",
              },
              {
                label: "Kentang Granola",
                value: "25 ton",
                pct: 32,
                color: "#BFD931",
              },
              {
                label: "Bawang Merah",
                value: "10 ton",
                pct: 13,
                color: "#FFD62F",
              },
            ]}
          />
        </Land>
      </div>
    </div>
  );
}

export default function DasborMitraPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DasborMitraContent />
    </Suspense>
  );
}
