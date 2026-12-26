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
  title: "Dasbor Petani",
  description:
    "Pantau luas lahan aktif, proyeksi panen bulanan, status kuota kecamatan, dan tawaran mitra serap Anda.",
};

const RENCANA_TAWARAN_LIST = [
  {
    judul: "Kentang, Lahan Blok A Pandesari",
    meta: "0,50 ha, Panen 18 Feb 2027",
    status: "Terverifikasi PPL",
    tone: "aman" as const,
  },
  {
    judul: "Bawang Merah, Lereng Timur Ngroto",
    meta: "0,35 ha, Mulai 28 Des 2026",
    status: "Perlu Koordinat",
    tone: "waspada" as const,
  },
  {
    judul: "Tawaran CV Pangan Sejahtera: Kentang A",
    meta: "2,5 ton, Rp16.500/kg",
    status: "Tawaran Baru",
    tone: "lime" as const,
  },
  {
    judul: "Jadwal Pemupukan Susulan, Fase 35 HST",
    meta: "30 Des 2026, NPK + Organik",
    status: "Terjadwal",
    tone: "netral" as const,
  },
] as const;

const PROYEKSI_PANEN_BARS = [
  { month: "Jan", pct: 32 },
  { month: "Feb", pct: 40 },
  { month: "Mar", pct: 48 },
  { month: "Apr", pct: 44 },
  { month: "Mei", pct: 54 },
  { month: "Jun", pct: 62 },
  { month: "Jul", pct: 58 },
  { month: "Agu", pct: 66 },
  { month: "Sep", pct: 60 },
  { month: "Okt", pct: 86, isHighlight: true },
  { month: "Nov", pct: 76, isForecast: true },
  { month: "Des", pct: 90, isForecast: true },
];

async function DasborPetaniContent() {
  const session = await requireRole(["petani"]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header Dasbor Petani: 1 CTA Primer (+ Buat Rencana Tanam) + 1 Outline (Tanya Jemi) */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <RiseTitle
              text="Dasbor Petani"
              as="h1"
              className="font-display text-2xl font-bold text-ink sm:text-[32px]"
            />
            <StatusBadge tone="lime" size="sm">
              1,40 ha aktif, Pujon
            </StatusBadge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Halo, {session.profile.nama} · Desember 2026, diperbarui 09.00 WIB
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dasbor/petani/klinik?tab=jemi"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Tanya Jemi
          </Link>
          <Link
            href="/dasbor/petani/perencana-tanam"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            + Buat Rencana Tanam
          </Link>
        </div>
      </div>

      {/* 4 Kartu KPI Petani */}
      <section
        aria-label="Ringkasan lahan dan panen"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <KpiLift
          index={0}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-sage/85 p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Luas Lahan Aktif
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={1.4} decimals={2} suffix=" ha" delay={0.08} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="aman" size="sm">
              +0,35 ha
            </StatusBadge>
            <span className="text-ink-muted">2 petak aktif</span>
          </div>
          <Link
            href="/dasbor/petani/lahan"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Kelola lahan <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={1}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-lime-soft/80 p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Estimasi Panen Musim Ini
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={11.2} decimals={1} suffix=" ton" delay={0.14} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="aman" size="sm">
              +18,4%
            </StatusBadge>
            <span className="text-ink-muted">vs musim lalu</span>
          </div>
          <Link
            href="/dasbor/petani/kelola-panen"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Buka kelola panen <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={2}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-waspada-soft p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Kuota Bawang Merah Pujon
          </p>
          <p className="font-display text-3xl font-bold text-ink">
            Zona Kuning
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="waspada" size="sm">
              Waspada 84%
            </StatusBadge>
            <span className="text-ink-muted">cek 3 alternatif</span>
          </div>
          <Link
            href="/dasbor/petani/perencana-tanam"
            className="inline-flex items-center gap-1 text-xs font-bold text-waspada-text hover:underline"
          >
            Buka perencana tanam <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={3}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-surface p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Cuaca BMKG Pujon
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={21} decimals={0} suffix="°C" delay={0.22} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="aman" size="sm">
              82% RH
            </StatusBadge>
            <span className="text-ink-muted">hujan ringan sore</span>
          </div>
          <Link
            href="/dasbor/petani/klinik"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Lihat saran semai <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>
      </section>

      {/* Baris Grafik: Skor Kesiapan Tanam (Gauge Hijau) + Proyeksi Panen Bulanan */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={4} className="lg:col-span-5">
          <ScoreGaugeCard
            title="Skor Kesiapan Tanam"
            score={86}
            delta="+6"
            caption="skor kesiapan tanam"
            headline="Peluang tinggi untuk Kentang & Kubis"
            description="Kuota aman 42% di Pujon dengan permintaan mitra aktif 42 ton bulan ini."
            ctaLabel="Lihat rekomendasi tanam"
            ctaHref="/dasbor/petani/perencana-tanam"
          />
        </Land>
        <Land index={5} className="lg:col-span-7">
          <MonthlyBarChartCard
            title="Proyeksi Panen Bulanan"
            subtitle="74,8 ton sepanjang 2026"
            averageLabel="rata 7,8 t"
            highlightMonth="Okt 2026"
            highlightMetricLabel="Proyeksi Panen"
            highlightValue="11,2 ton"
            highlightDeltaLabel="vs tahun lalu"
            highlightDelta="+18,4%"
            bars={PROYEKSI_PANEN_BARS}
          />
        </Land>
      </div>

      {/* Baris Bawah: List 3-Kolom Anti-Zigzag + Donut Komposisi Komoditas */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={6} className="lg:col-span-8">
          <section className="rounded-[24px] bg-surface p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                Rencana Tanam &amp; Tawaran Mitra Aktif
              </h2>
              <span className="text-xs font-medium text-ink-muted">
                Semua 4 catatan terbaru
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {RENCANA_TAWARAN_LIST.map((row, idx) => (
                <StaggerRow
                  key={row.judul}
                  index={idx}
                  baseDelay={0.28}
                  className="grid grid-cols-1 items-center gap-2.5 rounded-[14px] bg-surface-soft px-4 py-3.5 md:grid-cols-[260px_1fr_144px] md:gap-4"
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
            title="Komposisi Komoditas Lahan"
            headline="1,40 ha"
            subtitle="3 komoditas aktif musim ini"
            centerValue="52%"
            centerLabel="Kentang"
            segments={[
              {
                label: "Kentang Dataran Tinggi",
                value: "0,73 ha",
                pct: 52,
                color: "#1E4D16",
              },
              {
                label: "Kubis Rotasi",
                value: "0,42 ha",
                pct: 30,
                color: "#BFD931",
              },
              {
                label: "Bawang Merah",
                value: "0,25 ha",
                pct: 18,
                color: "#FFD62F",
              },
            ]}
          />
        </Land>
      </div>
    </div>
  );
}

export default function DasborPetaniPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DasborPetaniContent />
    </Suspense>
  );
}
