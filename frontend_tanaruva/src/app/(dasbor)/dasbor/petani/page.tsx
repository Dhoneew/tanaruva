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
  type StatusBadgeTone,
} from "@/components/ui";
import { requireRole } from "@/lib/dal";
import {
  fetchProyeksiBulananLive,
  fetchRencanaTanamPetaniLive,
  fetchRingkasanPetaniLive,
} from "@/lib/dasbor-api";
import { formatAngkaId, formatRupiah } from "@/lib/domain";

export const metadata: Metadata = {
  title: "Dasbor Petani",
  description:
    "Pantau luas lahan aktif, proyeksi panen bulanan, status kuota kecamatan, dan tawaran mitra serap Anda.",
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

async function DasborPetaniContent() {
  const session = await requireRole(["petani"]);
  const [liveRingkasan, liveRencana, liveProyeksi] = await Promise.all([
    fetchRingkasanPetaniLive(session.accessToken),
    fetchRencanaTanamPetaniLive(session.accessToken),
    fetchProyeksiBulananLive(session.accessToken, 2026),
  ]);

  const totalLuasHa = liveRingkasan?.totalLuasHa ?? 0;
  const jumlahPetak = liveRingkasan?.jumlahPetak ?? 0;
  const kecamatanNama = liveRingkasan?.kecamatanUtamaNama ?? session.profile.wilayah;
  const cuaca = liveRingkasan?.cuaca;
  const kuotaSorotan = liveRingkasan?.kuotaSorotan;
  const komoditasAman = liveRingkasan?.komoditasAman ?? [];
  const komposisi = liveRingkasan?.komposisiKomoditas ?? [];
  const topKomposisi = komposisi[0];

  const chartBars =
    liveProyeksi && liveProyeksi.bars.length === 12
      ? liveProyeksi.bars.map((b) => ({
          month: b.month,
          pct: b.proyeksiTon > 0 ? Math.max(12, b.pct) : 6,
          isHighlight: b.proyeksiTon > 0 && b.isHighlight,
          isForecast: b.isForecast,
        }))
      : EMPTY_BARS;

  const totalProyeksiTon = liveProyeksi?.totalTahunanTon ?? 0;
  const rataBulananTon = liveProyeksi?.rataRataBulananTon ?? 0;
  const highlightTon =
    liveProyeksi && liveProyeksi.totalTahunanTon > 0
      ? liveProyeksi.highlight.proyeksiTon
      : liveRingkasan?.estimasiPanenMusimIniTon ?? 0;
  const highlightMonth =
    liveProyeksi && liveProyeksi.totalTahunanTon > 0
      ? liveProyeksi.highlight.bulan
      : "Belum Ada Data";
  const highlightDelta =
    liveProyeksi && liveProyeksi.highlight.deltaYoyPersen !== 0
      ? `${liveProyeksi.highlight.deltaYoyPersen > 0 ? "+" : ""}${formatAngkaId(liveProyeksi.highlight.deltaYoyPersen, 1)}%`
      : "Data live";

  const aktivitasList: {
    id: string;
    judul: string;
    meta: string;
    status: string;
    tone: StatusBadgeTone;
  }[] = [
    ...liveRencana.slice(0, 3).map((rt) => ({
      id: `rt-${rt.id}`,
      judul: `${rt.komoditas}, ${rt.namaPetak}`,
      meta: `${formatAngkaId(rt.luasTanamHa)} ha, Panen ${String(rt.estimasiPanenTanggal).slice(0, 10)}`,
      status:
        rt.statusVerifikasi === "terverifikasi"
          ? "Terverifikasi PPL"
          : rt.statusVerifikasi === "revisi"
          ? "Perlu Revisi"
          : "Menunggu PPL",
      tone: (rt.statusVerifikasi === "terverifikasi"
        ? "aman"
        : rt.statusVerifikasi === "revisi"
        ? "penuh"
        : "waspada") as StatusBadgeTone,
    })),
    ...(liveRingkasan?.tawaranMasukTerbaru ?? []).slice(0, 3).map((tw) => ({
      id: `tw-${tw.id}`,
      judul: `Tawaran ${tw.mitraNama}: ${tw.komoditas} Grade ${tw.grade}`,
      meta: `${formatAngkaId(tw.volumeTawaranTon, 1)} ton, ${formatRupiah(tw.hargaTawaranPerKg)}/kg`,
      status:
        tw.status === "menunggu"
          ? "Tawaran Baru"
          : tw.status === "diterima"
          ? "Diterima"
          : tw.status === "selesai"
          ? "Selesai"
          : "Ditutup",
      tone: (tw.status === "menunggu"
        ? "lime"
        : tw.status === "diterima"
        ? "aman"
        : "netral") as StatusBadgeTone,
    })),
  ].slice(0, 5);

  const kuotaZonaLabel =
    kuotaSorotan?.statusZona === "penuh"
      ? "Zona Merah"
      : kuotaSorotan?.statusZona === "waspada"
      ? "Zona Kuning"
      : "Zona Hijau";
  const kuotaBadgeTone: StatusBadgeTone =
    kuotaSorotan?.statusZona === "penuh"
      ? "penuh"
      : kuotaSorotan?.statusZona === "waspada"
      ? "waspada"
      : "aman";

  return (
    <div className="flex flex-col gap-6">
      {/* Header Dasbor Petani */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <RiseTitle
              text="Dasbor Petani"
              as="h1"
              className="font-display text-2xl font-bold text-ink sm:text-[32px]"
            />
            <StatusBadge tone="lime" size="sm">
              {formatAngkaId(totalLuasHa)} ha aktif, {kecamatanNama}
            </StatusBadge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Halo, {session.profile.nama} · {session.profile.organisasi}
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

      {/* 4 Kartu KPI Petani (100% Live PostgreSQL + Open-Meteo) */}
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
            <CountUp value={totalLuasHa} decimals={2} suffix=" ha" delay={0.08} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="aman" size="sm">
              {jumlahPetak} petak
            </StatusBadge>
            <span className="text-ink-muted">
              {jumlahPetak > 0 ? `Kec. ${kecamatanNama}` : "belum terdaftar"}
            </span>
          </div>
          <Link
            href="/dasbor/petani/lahan"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            {jumlahPetak > 0 ? "Kelola lahan" : "Daftarkan lahan pertama"}{" "}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
            <CountUp value={highlightTon} decimals={1} suffix=" ton" delay={0.14} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="aman" size="sm">
              {highlightDelta}
            </StatusBadge>
            <span className="text-ink-muted">
              {liveRingkasan?.tawaranMasukMenunggu
                ? `${liveRingkasan.tawaranMasukMenunggu} tawaran baru`
                : "pantau penawaran"}
            </span>
          </div>
          <Link
            href="/dasbor/petani/kelola-panen"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Buka kelola panen{" "}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={2}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-waspada-soft p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            {kuotaSorotan
              ? `Kuota ${kuotaSorotan.komoditas} ${kecamatanNama}`
              : `Kuota Wilayah ${kecamatanNama}`}
          </p>
          <p className="font-display text-3xl font-bold text-ink">
            {kuotaZonaLabel}
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone={kuotaBadgeTone} size="sm">
              {kuotaSorotan ? `${kuotaSorotan.rasioPersen}% terisi` : "Terpantau"}
            </StatusBadge>
            <span className="text-ink-muted">
              {komoditasAman.length > 0
                ? `${komoditasAman.length} alternatif aman`
                : "cek peta zonasi"}
            </span>
          </div>
          <Link
            href="/dasbor/petani/perencana-tanam"
            className="inline-flex items-center gap-1 text-xs font-bold text-waspada-text hover:underline"
          >
            Buka perencana tanam{" "}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>

        <KpiLift
          index={3}
          className="flex flex-col justify-between gap-3 rounded-[20px] bg-surface p-5 shadow-card-sm"
        >
          <p className="text-xs font-semibold text-ink-muted">
            Cuaca Live {cuaca?.kecamatanNama ?? kecamatanNama}
          </p>
          <p className="font-display text-3xl font-bold text-ink tabular-nums">
            <CountUp value={cuaca?.suhuC ?? 24} decimals={0} suffix="°C" delay={0.22} />
          </p>
          <div className="flex items-center gap-2 text-xs">
            <StatusBadge tone="aman" size="sm">
              {cuaca?.kelembapanRh ?? 78}% RH
            </StatusBadge>
            <span className="truncate text-ink-muted">
              {cuaca?.kondisi ?? "berawan"}
            </span>
          </div>
          <Link
            href="/dasbor/petani/klinik"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
          >
            Cek Klinik Tanaman{" "}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </KpiLift>
      </section>

      {/* Baris Grafik: Skor Kesiapan Tanam + Proyeksi Panen Bulanan */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={4} className="lg:col-span-5">
          <ScoreGaugeCard
            title="Skor Kesiapan Tanam"
            score={liveRingkasan?.skorKesiapan ?? 45}
            delta={jumlahPetak > 0 ? `${jumlahPetak} petak` : "Baru"}
            caption="kesiapan lahan & peluang pasar"
            headline={
              komoditasAman.length > 0
                ? `Peluang aman untuk ${komoditasAman.slice(0, 2).map((k) => k.komoditas.split(" ")[0]).join(" & ")}`
                : `Lengkapi petak lahan di Kec. ${kecamatanNama}`
            }
            description={
              komoditasAman[0]
                ? `Kuota ${komoditasAman[0].komoditas} baru terisi ${komoditasAman[0].rasioPersen}% di ${kecamatanNama} dengan permintaan mitra ${liveRingkasan?.totalPermintaanAmanTon ?? 0} ton.`
                : "Daftarkan petak lahan pertama Anda untuk melihat rekomendasi komoditas dan proyeksi panen."
            }
            ctaLabel={
              jumlahPetak > 0
                ? "Lihat rekomendasi tanam"
                : "Tambah lahan pertama"
            }
            ctaHref={
              jumlahPetak > 0
                ? "/dasbor/petani/perencana-tanam"
                : "/dasbor/petani/lahan"
            }
          />
        </Land>
        <Land index={5} className="lg:col-span-7">
          <MonthlyBarChartCard
            title="Proyeksi Panen Bulanan"
            subtitle={
              totalProyeksiTon > 0
                ? `${formatAngkaId(totalProyeksiTon, 1)} ton sepanjang 2026`
                : "Belum ada catatan panen di 2026"
            }
            averageLabel={`rata ${formatAngkaId(rataBulananTon, 1)} t`}
            highlightMonth={highlightMonth}
            highlightMetricLabel="Proyeksi Panen"
            highlightValue={`${formatAngkaId(highlightTon, 1)} ton`}
            highlightDeltaLabel="Status"
            highlightDelta={highlightDelta}
            bars={chartBars}
          />
        </Land>
      </div>

      {/* Baris Bawah: Rencana & Tawaran Live + Donut Komposisi Komoditas */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Land index={6} className="lg:col-span-8">
          <section className="rounded-[24px] bg-surface p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                Rencana Tanam &amp; Tawaran Mitra Aktif
              </h2>
              <span className="text-xs font-medium text-ink-muted">
                {aktivitasList.length} catatan terbaru
              </span>
            </div>

            {aktivitasList.length === 0 ? (
              <div className="mt-4 flex flex-col items-start gap-3 rounded-[16px] bg-surface-soft p-6">
                <p className="text-sm font-bold text-ink">
                  Belum Ada Rencana Tanam atau Tawaran Masuk
                </p>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Mulai dengan mendaftarkan petak lahan Anda, lalu simulasikan
                  kuota komoditas di Perencana Tanam agar panen Anda tercatat
                  dan dapat ditawar Mitra Serap.
                </p>
                <Link
                  href="/dasbor/petani/lahan"
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  + Daftarkan Petak Lahan
                </Link>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-2.5">
                {aktivitasList.map((row, idx) => (
                  <StaggerRow
                    key={row.id}
                    index={idx}
                    baseDelay={0.22}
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
            )}
          </section>
        </Land>

        <Land index={7} className="lg:col-span-4">
          <CompositionDonutCard
            title="Komposisi Komoditas Lahan"
            headline={`${formatAngkaId(totalLuasHa)} ha`}
            subtitle={
              komposisi.length > 0
                ? `${komposisi.length} komoditas aktif pada lahan Anda`
                : "Belum ada lahan terdaftar"
            }
            centerValue={topKomposisi ? `${topKomposisi.pct}%` : "0%"}
            centerLabel={
              topKomposisi
                ? topKomposisi.label.split(" ")[0] ?? "Lahan"
                : "Kosong"
            }
            segments={
              komposisi.length > 0
                ? komposisi.map((seg) => ({
                    label: seg.label,
                    value: `${formatAngkaId(seg.luasHa)} ha`,
                    pct: seg.pct,
                    color: seg.color,
                  }))
                : [
                    {
                      label: "Belum ada petak lahan",
                      value: "0,00 ha",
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

export default function DasborPetaniPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DasborPetaniContent />
    </Suspense>
  );
}
