import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { StatusBadge, buttonVariants } from "@/components/ui";
import { fetchPustakaBySlugLive } from "@/lib/public-api";
import { PANDUAN_PUSTAKA_TANI } from "@/lib/public-data";

interface PanduanDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PANDUAN_PUSTAKA_TANI.map((guide) => ({
    slug: guide.slug,
  }));
}

export async function generateMetadata({
  params,
}: PanduanDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = await fetchPustakaBySlugLive(slug);

  if (!guide) {
    return {
      title: "Panduan Tidak Ditemukan",
    };
  }

  return {
    title: `${guide.judul} — Pustaka Tani`,
    description: `${guide.ringkasan} Siklus panen ${guide.siklusPanen}, ketinggian ${guide.ketinggian}.`,
    alternates: {
      canonical: `/pustaka-tani/${guide.slug}`,
    },
  };
}

export default async function PanduanDetailPage({
  params,
}: PanduanDetailPageProps) {
  const { slug } = await params;
  const guide = await fetchPustakaBySlugLive(slug);

  if (!guide) {
    notFound();
  }

  const komoditasPendek = guide.komoditas.split(" ")[0];

  return (
    <main className="flex flex-1 flex-col bg-canvas">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
        {/* Baris Navigasi Kembali & 1 CTA Primer */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/pustaka-tani"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-forest transition-opacity hover:opacity-80"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Pustaka Tani
          </Link>

          <Link
            href="/masuk?next=/dasbor/petani/perencana-tanam"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            Buat Rencana Tanam
          </Link>
        </div>

        {/* Layout 2 Kolom: Kiri Artikel Baca + Kanan Kartu Ringkasan Hijau Gelap (#1E4D16) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Artikel Utama */}
          <article className="flex flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-card sm:p-10 lg:col-span-8">
            <div className="flex flex-col items-start gap-3">
              <StatusBadge tone="lime" size="sm">
                {guide.badgeLabel}, TERVALIDASI DTPHP
              </StatusBadge>
              <h1 className="font-display text-2xl font-bold leading-tight text-ink sm:text-[32px]">
                {guide.judul}
              </h1>
              <p className="text-sm text-ink-muted tabular-nums">
                Diperbarui {guide.diperbarui}, siklus panen {guide.siklusPanen},
                ketinggian {guide.ketinggian}
              </p>
            </div>

            <div className="flex flex-col gap-7 rounded-[18px] bg-surface-soft p-6 sm:p-8">
              {guide.bagian.map((sec) => (
                <section key={sec.judul} className="flex flex-col gap-2.5">
                  <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                    {sec.judul}
                  </h2>

                  {sec.paragraf ? (
                    <p className="max-w-[68ch] text-sm leading-relaxed text-ink sm:text-[15px]">
                      {sec.paragraf}
                    </p>
                  ) : null}

                  {sec.langkah && sec.langkah.length > 0 ? (
                    <ol className="flex max-w-[68ch] list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-ink sm:text-[15px]">
                      {sec.langkah.map((step, i) => (
                        <li key={i} className="pl-1">
                          {step}
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </section>
              ))}
            </div>
          </article>

          {/* Kartu Ringkasan Praktis Hijau Tua (#1E4D16) + Tombol Terang #FFFBF5 */}
          <aside className="flex flex-col gap-5 rounded-[24px] bg-forest p-6 text-ink-on-dark shadow-card sm:p-7 lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="font-display text-xl font-bold text-ink-on-dark">
              Ringkasan Praktis Panduan
            </h2>

            <dl className="flex flex-col gap-2 text-sm text-ink-on-dark-muted tabular-nums">
              <div className="flex items-center justify-between gap-3">
                <dt>Ketinggian lahan</dt>
                <dd className="font-semibold text-ink-on-dark">
                  {guide.ketinggian}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt>Siklus panen</dt>
                <dd className="font-semibold text-ink-on-dark">
                  {guide.siklusPanen}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt>Kuota rujukan</dt>
                <dd className="font-semibold text-lime">
                  {guide.kuotaReferensi}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt>Harga acuan</dt>
                <dd className="font-semibold text-ink-on-dark">
                  {guide.hargaAcuan}
                </dd>
              </div>
            </dl>

            {/* Tombol Kontras Tinggi #FFFBF5 di atas kartu #1E4D16 */}
            <Link
              href={`/peta-pangan${guide.petaQuery}`}
              className={buttonVariants({
                variant: "light",
                size: "lg",
                fullWidth: true,
              })}
            >
              <span>Lihat {komoditasPendek} di Peta Pangan</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="relative h-48 w-full overflow-hidden rounded-[16px] bg-forest-deep">
              <Image
                src={guide.gambar}
                alt={guide.lokasiFoto}
                fill
                sizes="(max-width: 1024px) 100vw, 380px"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-bold text-ink shadow-card-sm">
                {guide.lokasiFoto}
              </span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
