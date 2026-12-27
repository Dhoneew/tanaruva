import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  CompositionDonutCard,
  MonthlyBarChartCard,
  ScoreGaugeCard,
} from "@/components/dasbor/DasborCharts";
import { PenawaranSiapSerapClient } from "@/components/dasbor/mitra/PenawaranSiapSerapClient";
import {
  CountUp,
  KpiLift,
  Land,
  RiseTitle,
} from "@/components/motion/TanaruvaMotion";
import {
  DashboardSkeleton,
  StatusBadge,
  buttonVariants,
} from "@/components/ui";
import { requireRole } from "@/lib/dal";
import {
  fetchPenawaranSiapSerapLive,
  fetchRingkasanMitraLive,
} from "@/lib/dasbor-api";
import { formatAngkaId } from "@/lib/domain";

export const metadata: Metadata = {
  title: "Dasbor Mitra Serap",
  description:
    "Pantau penawaran panen siap serap, kebutuhan pratanam aktif, dan pelacakan kesepakatan dengan petani Kabupaten Malang.",
};

const EMPTY_BARS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
].map((month, idx) => ({
  month,
  pct: 6,
  isHighlight: false,
  isForecast: idx >= 10,
}));

async function DasborMitraContent() {
  const session = await requireRole(["mitra_serap"]);
  const [liveRingkasan, livePenawaran] = await Promise.all([
    fetchRingkasanMitraLive(session.accessToken),
    fetchPenawaranSiapSerapLive(session.accessToken),
  ]);

  const kebutuhanAktifTon = liveRingkasan?.kebutuhanPratanamAktifTon ?? 0;
  const lotSiapSerap = liveRingkasan?.penawaranSiapSerapLot ?? 0;
  const kesepakatanAktif = liveRingkasan?.kesepakatanDiterimaAktif ?? 0;
  const realisasiTon = liveRingkasan?.totalVolumeKesepakatanTon ?? 0;
  const indeksPemenuhan = liveRingkasan?.indeksPemenuhan ?? 0;
  const komposisi = liveRingkasan?.komposisiKebutuhan ?? [];
  const topKomoditas = komposisi[0];

  const serapanBulanan = liveRingkasan?.serapanBulanan;
  const chartBars =
    serapanBulanan && serapanBulanan.bars.length === 12
      ? serapanBulanan.bars
      : EMPTY_BARS;

  const panenRows = livePenawaran.slice(0, 6).map((p) => ({
    id: p.id,
    komoditas: p.komoditas,
    grade: p.grade,
    petaniNama: p.petaniNama,
    kecamatan: p.kecamatan,
    sisaStokTon: p.sisaStokTon,
    hargaPerKg: p.hargaPerKg,
    tanggalPanen: p.tanggalPanen,
    status: p.status,
  }));

  const isVerified = session.profile.statusVerifikasi === "Terverifikasi";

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
            <StatusBadge
              tone={isVerified ? "aman" : "waspada"}
              size="sm"
            >
              {session.profile.badgeVerifikasi}
            </StatusBadge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {session.profile.nama} · {session.profile.wilayah}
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

      {!isVerified ? (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-waspada-soft p-5 shadow-card-sm sm:flex-row sm:items-center"
        >
          <div className="max-w-2xl">
            <p className="font-display text-sm font-bold text-waspada-text">
              Akun Mitra Serap Sedang Menunggu Verifikasi DTPHP
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink">
              Anda sudah dapat memantau ketersediaan panen Kabupaten Malang dan
              melengkapi profil usaha. Tombol Pasang Kebutuhan Pratanam dan
              Ajukan Tawaran akan aktif otomatis setelah disetujui Pemantau
              DTPHP.
            </p>
          </div>
          <Link
            href="/dasbor/mitra/profil"
            className={buttonVariants({
              variant: "secondary",
              size: "sm",
              className: "shrink-0",
            })}
          >
            Lengkapi Profil Usaha
          </Link>
        </div>
      ) : null}

      {/* 4 Kartu KPI Mitra (100% Data Live PostgreSQL) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiLift
          index={0}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-sage/85 p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Kebutuhan Pratanam Aktif
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp
              value={kebutuhanAktifTon}
              decimals={0}
              suffix=" ton"
              delay={0.08}
            />
          </p>
          <Link
            href="/dasbor/mitra/kebutuhan"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Kelola kebutuhan{" "}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
            <CountUp
              value={lotSiapSerap}
              decimals={0}
              suffix=" lot"
              delay={0.14}
            />
          </p>
          <Link
            href="/dasbor/mitra/peta"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Cek sebaran panen{" "}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
            <CountUp
              value={kesepakatanAktif}
              decimals={0}
              suffix=" aktif"
              delay={0.18}
            />
          </p>
          <Link
            href="/dasbor/mitra/kesepakatan"
            className="inline-flex items-center gap-1 text-xs font-bold text-waspada-text hover:underline"
          >
            Pantau serah terima{" "}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={3}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-surface p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Realisasi Serapan Tercatat
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp
              value={realisasiTon}
              decimals={1}
              suffix=" ton"
              delay={0.22}
            />
          </p>
          <Link
            href="/dasbor/mitra/profil"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Profil usaha{" "}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>
      </section>

      {/* Grafik Gauge & Volume Serapan Bulanan */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={4} className="lg:col-span-5">
          <ScoreGaugeCard
            title="Indeks Pemenuhan Pasokan"
            score={indeksPemenuhan}
            delta={`${liveRingkasan?.jumlahKebutuhanAktif ?? 0} target`}
            caption="rasio serapan vs kebutuhan aktif"
            headline={
              kebutuhanAktifTon > 0
                ? `${formatAngkaId(realisasiTon, 1)} dari ${formatAngkaId(kebutuhanAktifTon, 0)} ton terpenuhi`
                : "Pasang kebutuhan pratanam pertama Anda"
            }
            description={
              lotSiapSerap > 0
                ? `Tersedia ${lotSiapSerap} lot panen petani aktif di Kabupaten Malang yang siap Anda tawar langsung.`
                : "Kebutuhan pratanam Anda akan tampil bagi petani di Kabupaten Malang sebelum mereka mulai tanam."
            }
            ctaLabel="Atur kebutuhan pratanam"
            ctaHref="/dasbor/mitra/kebutuhan"
          />
        </Land>
        <Land index={5} className="lg:col-span-7">
          <MonthlyBarChartCard
            title="Volume Tawaran & Serapan Bulanan"
            subtitle={`${formatAngkaId(serapanBulanan?.totalTon ?? 0, 1)} ton tercatat di akun Anda`}
            averageLabel={`rata ${formatAngkaId(serapanBulanan?.rataBulananTon ?? 0, 1)} t`}
            highlightMonth={serapanBulanan?.highlightMonth ?? "-"}
            highlightMetricLabel="Volume Puncak"
            highlightValue={`${formatAngkaId(serapanBulanan?.highlightTon ?? 0, 1)} ton`}
            highlightDeltaLabel="Tawaran menunggu"
            highlightDelta={`${liveRingkasan?.tawaranMenungguRespon ?? 0} lot`}
            bars={chartBars}
          />
        </Land>
      </div>

      {/* List Interaktif Penawaran Panen Siap Serap + Donut Komposisi Kebutuhan */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={6} className="lg:col-span-8">
          <PenawaranSiapSerapClient items={panenRows} isVerified={isVerified} />
        </Land>

        <Land index={7} className="lg:col-span-4">
          <CompositionDonutCard
            title="Komposisi Kebutuhan Mitra"
            headline={`${formatAngkaId(kebutuhanAktifTon, 0)} ton`}
            subtitle={
              komposisi.length > 0
                ? `${komposisi.length} komoditas target aktif`
                : "Belum ada kebutuhan aktif"
            }
            centerValue={topKomoditas ? `${topKomoditas.pct}%` : "0%"}
            centerLabel={topKomoditas ? topKomoditas.label.split(" ")[0] ?? "Target" : "Kosong"}
            segments={
              komposisi.length > 0
                ? komposisi.map((c) => ({
                    label: c.label,
                    value: `${formatAngkaId(c.ton, 0)} ton`,
                    pct: c.pct,
                    color: c.color,
                  }))
                : [
                    {
                      label: "Belum ada kebutuhan terpasang",
                      value: "0 ton",
                      pct: 100,
                      color: "#DCEEC9",
                    },
                  ]
            }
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
