import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { GaleriBilahAccordion } from "@/components/public/GaleriBilahAccordion";
import { HeroCloudSeam } from "@/components/public/HeroCloudSeam";
import { HeroParallax } from "@/components/public/HeroParallax";
import { KomoditasCardFan } from "@/components/public/KomoditasCardFan";
import { MasalahSolusiAccordion } from "@/components/public/MasalahSolusiAccordion";
import { PustakaHorizontalScroll } from "@/components/public/PustakaHorizontalScroll";
import {
  RingkasanPanganAgregat,
  RingkasanPanganSkeleton,
} from "@/components/public/RingkasanPanganAgregat";
import { SuaraKomunitasDeck } from "@/components/public/SuaraKomunitasDeck";
import {
  RevealStaggerItem,
  SplitHeading,
  StickyFolderItem,
} from "@/components/motion/PublicMotion";
import { buttonVariants } from "@/components/ui";
import {
  GALERI_LAPANGAN_MALANG,
  GLOSARIUM_SINGKAT,
  KOMODITAS_SOROTAN_BERANDA,
  SUARA_KOMUNITAS,
} from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Tanaruva — Tanam Tepat, Panen Terarah, Pangan Terjaga",
  description:
    "Atur rencana tanam sesuai kuota wilayah dan kebutuhan pasar di 33 kecamatan Kabupaten Malang bersama Petani, Mitra Serap, dan Pemantau Pangan.",
  alternates: {
    canonical: "/",
  },
};

const PUSTAKA_BERANDA = [
  {
    kategori: "BUDIDAYA TANAMAN",
    judul: "Rotasi Komoditas Dataran Tinggi",
    ringkasan: "Panduan langkah pola tanam langsung di web.",
    gambar: "/images/pustaka-budidaya.jpg",
    href: "/pustaka-tani/rotasi-kubis",
  },
  {
    kategori: "PENGELOLAAN PERTANIAN",
    judul: "Pencatatan Panen dan Sortasi Mutu",
    ringkasan: "Cara pencatatan dan standar mutu hasil panen.",
    gambar: "/images/pustaka-sortasi.jpg",
    href: "/pustaka-tani/sortasi-grade-cabai-rawit",
  },
  {
    kategori: "PENANGANAN HAMA",
    judul: "Pengendalian Hama Terpadu Sayuran",
    ringkasan: "Langkah pencegahan hama terukur di lahan.",
    gambar: "/images/pustaka-hama.jpg",
    href: "/pustaka-tani/bibit-bawang-merah-tahan-hujan",
  },
  {
    kategori: "PENYAKIT TANAMAN",
    judul: "Pencegahan Busuk Daun Musim Hujan",
    ringkasan: "Cara mengenali gejala awal penyakit tanaman.",
    gambar: "/images/pustaka-penyakit.jpg",
    href: "/pustaka-tani/pemupukan-berimbang-padi",
  },
] as const;

const EKOSISTEM_PERAN = [
  {
    tab: "Petani Hulu",
    judul: "Rencanakan komoditas dengan acuan kuota wilayah sebelum menanam.",
    deskripsi:
      "Cek kuota kecamatan, pilih komoditas aman, catat panen, dan tawarkan ke mitra.",
    ctaLabel: "Daftar sebagai Petani",
    ctaHref: "/daftar?peran=petani",
    ctaVariant: "primary" as const,
    tabBg: "bg-lime text-ink",
    cardBg: "bg-lime text-ink",
    descColor: "text-forest",
    descSize: "text-[15px] leading-[24px]",
    gambar: "/images/ilustrasi-petani.jpg",
    alt: "Ilustrasi petani merencanakan komoditas sayuran di lereng Kabupaten Malang",
    badgeTitle: "Hulu",
    badgeTitleSize: "text-[14px]",
    badgeSub: "Lahan",
  },
  {
    tab: "Mitra Serap Hilir",
    judul: "Temukan jadwal panen dan pasokan hasil pertanian lebih awal.",
    deskripsi:
      "Pasang kebutuhan pratanam, pantau jadwal panen, lalu ajukan pembelian langsung.",
    ctaLabel: "Daftar sebagai Mitra Serap",
    ctaHref: "/daftar?peran=mitra_serap",
    ctaVariant: "primary" as const,
    tabBg: "bg-sage text-ink",
    cardBg: "bg-sage text-ink",
    descColor: "text-[#4B3D00]",
    descSize: "text-[15px] leading-[24px]",
    gambar: "/images/ilustrasi-mitra.jpg",
    alt: "Ilustrasi mitra serap menyiapkan pengangkutan hasil panen segar",
    badgeTitle: "Hilir",
    badgeTitleSize: "text-[14px]",
    badgeSub: "Serap",
  },
  {
    tab: "Pemantau Makro",
    judul: "Pantau neraca pangan dan kelola kuota aman 33 kecamatan.",
    deskripsi:
      "Pantau neraca pangan, atur kuota aman, dan verifikasi laporan lahan. Perlu kode instansi.",
    ctaLabel: "Daftar sebagai Pemantau",
    ctaHref: "/daftar?peran=pemantau",
    ctaVariant: "light" as const,
    tabBg: "bg-forest text-ink-on-dark",
    cardBg: "bg-forest text-ink-on-dark",
    descColor: "text-sage",
    descSize: "text-[14px] leading-[22px]",
    gambar: "/images/ilustrasi-pemantau.jpg",
    alt: "Ilustrasi pemantau pangan memverifikasi kuota aman 33 kecamatan",
    badgeTitle: "33",
    badgeTitleSize: "text-[16px]",
    badgeSub: "Kec.",
  },
] as const;

const TANARUVA_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Tanaruva",
      url: "https://tanaruva.id",
      logo: "https://tanaruva.id/images/tanaruva-logo.png",
      description:
        "Ekosistem pertanian digital Kabupaten Malang yang menghubungkan Petani, Mitra Serap, dan Pemantau untuk menyelaraskan kuota tanam serta ketahanan pangan 33 kecamatan.",
      areaServed: {
        "@type": "AdministrativeArea",
        name: "Kabupaten Malang, Jawa Timur, Indonesia",
      },
    },
    {
      "@type": "WebSite",
      name: "Tanaruva",
      url: "https://tanaruva.id",
      inLanguage: "id-ID",
    },
  ],
};

export default function BerandaPublikPage() {
  const safeJsonLd = JSON.stringify(TANARUVA_JSON_LD).replace(/</g, "\\u003c");

  return (
    <main className="flex flex-1 flex-col overflow-x-clip">
      {/* JSON-LD Terstruktur Aman */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />

      {/* 1. Hero Scenic dengan Parallax Daun 3-Lapisan & Sticky Frame Expansion */}
      <HeroParallax />

      {/* Transisi Awan Paralaks 3-Lapisan (menyambungkan batas bawah Hero ke latar #FAFBF5) */}
      <HeroCloudSeam />

      {/* 2. Ringkasan Kondisi Pangan 33 Kecamatan (PPR: 'use cache' + <Suspense> + Split Scroll Reveal) */}
      <Suspense fallback={<RingkasanPanganSkeleton />}>
        <RingkasanPanganAgregat />
      </Suspense>

      {/* 3. Ekosistem 3 Peran (Stacked Folder Tabs — Petani, Mitra Serap, Pemantau) */}
      <section className="mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-8 sm:pt-14 sm:pb-[72px]">
        <div className="flex max-w-2xl flex-col gap-3">
          <SplitHeading
            text="Tiga peran, satu lingkaran pangan."
            as="h2"
            className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-[40px] sm:leading-[46px]"
          />
          <p className="text-[15px] leading-[24px] text-ink-muted">
            Tiga peran saling terhubung dari lahan sampai pasar. Pilih peran
            setelah daftar.
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-6 sm:mt-9 sm:gap-9">
          {EKOSISTEM_PERAN.map((role, idx) => (
            <StickyFolderItem
              key={role.tab}
              index={idx}
              isLast={idx === EKOSISTEM_PERAN.length - 1}
            >
              {/* Tab Folder Kiri Atas (34px di mobile agar proporsional, 44px di sm+) */}
              <div
                className={[
                  "inline-flex h-[34px] w-fit items-center justify-center rounded-t-[14px] px-4 font-display text-[13.5px] font-bold sm:h-[44px] sm:rounded-t-[16px] sm:px-6 sm:text-[17px]",
                  role.tabBg,
                ].join(" ")}
              >
                {role.tab}
              </div>

              {/* Isi Kartu Peran: ringkas & proporsional di HP, lega di tablet/desktop */}
              <div
                className={[
                  "flex flex-col gap-4 rounded-tr-[22px] rounded-b-[22px] px-4 pt-7 pb-4 shadow-card-sm sm:gap-7 sm:rounded-tr-[28px] sm:rounded-b-[28px] sm:p-7 sm:shadow-none lg:flex-row lg:items-center lg:justify-between lg:gap-9",
                  role.cardBg,
                ].join(" ")}
              >
                <div className="flex flex-1 flex-col items-start gap-2.5 p-0.5 sm:gap-4 sm:p-3">
                  <h3 className="font-display text-[20px] font-bold leading-[1.25] tracking-[-0.025em] sm:text-[26px] sm:leading-[32px]">
                    {role.judul}
                  </h3>
                  <p
                    className={[
                      "max-w-[712px] text-[13.5px] leading-[20px] font-medium sm:text-[15px] sm:leading-[24px]",
                      role.descColor,
                    ].join(" ")}
                  >
                    {role.deskripsi}
                  </p>
                  <Link
                    href={role.ctaHref}
                    className={buttonVariants({
                      variant: role.ctaVariant,
                      size: "md",
                      className: "mt-1 min-h-[44px] px-5 sm:min-h-[46px] sm:px-6",
                    })}
                  >
                    {role.ctaLabel}
                  </Link>
                </div>

                <div className="relative h-44 w-full overflow-hidden rounded-[16px] bg-surface sm:h-[260px] sm:rounded-[20px] lg:h-[280px] lg:w-[520px] lg:shrink-0">
                  <Image
                    src={role.gambar}
                    alt={role.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-surface text-center shadow-[0_6px_16px_-2px_rgba(17,18,13,0.16)] sm:top-4 sm:right-4 sm:h-[68px] sm:w-[68px]">
                    <span
                      className={[
                        "font-display font-bold leading-none text-ink",
                        role.badgeTitleSize,
                      ].join(" ")}
                    >
                      {role.badgeTitle}
                    </span>
                    <span className="mt-0.5 text-[10px] font-semibold leading-none text-ink-muted sm:text-[11px]">
                      {role.badgeSub}
                    </span>
                  </div>
                </div>
              </div>
            </StickyFolderItem>
          ))}
        </div>
      </section>

      {/* 4. Komoditas & Kebutuhan Pasar (Fanned Deck Interaktif — 5 Kartu Komoditas) */}
      <section className="mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-8 sm:pt-14 sm:pb-[72px]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end sm:gap-10">
          <SplitHeading
            text="Kenali kebutuhan pasar sebelum menentukan komoditas."
            as="h2"
            className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-[38px] sm:leading-[44px]"
          />
          <Link
            href="/peta-pangan"
            className={buttonVariants({
              variant: "primary",
              size: "md",
              className: "min-h-[46px] shrink-0 px-6",
            })}
          >
            Lihat Komoditas di Peta
          </Link>
        </div>

        <KomoditasCardFan items={KOMODITAS_SOROTAN_BERANDA} initialIndex={2} />
      </section>

      {/* 5. Galeri Potret Lapangan (Expanding Strip Accordion .bilah — 6 Foto Malang) */}
      <section className="mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-8 sm:pt-16 sm:pb-[72px]">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-[14px] text-center">
          <SplitHeading
            text="Dari Lereng ke Pasar."
            as="h2"
            className="font-display text-4xl font-semibold tracking-[-0.033em] text-ink sm:text-[60px] sm:leading-[64px]"
          />
          <p className="text-base leading-[24px] text-ink-muted">
            Potret harian lahan, komoditas, dan distribusi hasil pertanian di
            Kabupaten Malang.
          </p>
        </div>

        <GaleriBilahAccordion
          items={[
            ...GALERI_LAPANGAN_MALANG.colA,
            ...GALERI_LAPANGAN_MALANG.colB,
            ...GALERI_LAPANGAN_MALANG.colC,
          ]}
        />
      </section>

      {/* 6. Cara Kerja / Permasalahan & Solusi (Accordion 01–03 Anti-Zigzag) */}
      <MasalahSolusiAccordion />

      {/* 7. Cuplikan Pustaka Tani (Sticky Horizontal Scroll di desktop, Snap Carousel di mobile) */}
      <PustakaHorizontalScroll guides={PUSTAKA_BERANDA} />

      {/* 8. Cerita Pengguna & Komunitas (Interactive Stacked Card Deck) */}
      <section className="mx-auto w-full max-w-[1360px] overflow-x-clip px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <p className="text-xs font-bold tracking-wider text-forest uppercase">
            CERITA PENGGUNA DAN KOMUNITAS
          </p>
          <SplitHeading
            text="Suara dari ladang, pasar, dan pemantau di Malang."
            as="h2"
            className="mt-2 font-display text-3xl font-bold leading-tight text-ink sm:text-[38px]"
          />
        </div>

        <SuaraKomunitasDeck items={SUARA_KOMUNITAS} />
      </section>

      {/* 9. Sorotan Asisten Virtual Jemi */}
      <section className="mx-auto w-full max-w-[1360px] px-4 py-10 sm:px-8 sm:py-14">
        <div className="grid grid-cols-1 gap-8 rounded-[28px] bg-surface p-7 shadow-card sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col items-start gap-4 lg:col-span-7">
            <p className="text-xs font-bold tracking-wider text-forest uppercase">
              JEMI ASISTEN VIRTUAL TANARUVA
            </p>
            <SplitHeading
              text="Tanya kuota dan pilihan tanam langsung lewat obrolan teks."
              as="h2"
              className="font-display text-3xl font-bold leading-tight text-ink sm:text-[34px]"
            />
            <p className="max-w-xl text-base leading-relaxed text-ink-muted">
              Tanya kuota kecamatan, saran komoditas aman, dan panduan budidaya
              lewat obrolan teks bersama Jemi di dasbor setelah masuk akun.
            </p>
            <Link
              href="/masuk"
              className={buttonVariants({
                variant: "primary",
                size: "md",
                className: "mt-1",
              })}
            >
              Coba Obrolan Jemi
            </Link>
          </div>

          <div className="flex flex-col gap-4 rounded-[24px] bg-surface-soft p-6 lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-forest">
                <Image
                  src="/images/jemi-avatar.jpg"
                  alt="Maskot Jemi bertopi caping asisten virtual Tanaruva"
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-display text-base font-bold text-ink">
                  Jemi · Asisten Tani
                </p>
                <p className="text-xs text-ink-muted">
                  Obrolan teks aktif di dasbor Petani
                </p>
              </div>
            </div>

            <RevealStaggerItem index={0}>
              <div className="rounded-[16px] bg-surface p-4 shadow-card-sm">
                <p className="text-xs font-semibold text-ink-muted">
                  Pertanyaan Petani Pujon
                </p>
                <p className="mt-1 text-sm font-medium text-ink">
                  &ldquo;Rencana tanam cabai rawit 0,35 ha di Pujon bulan ini aman
                  atau sebaiknya ganti komoditas?&rdquo;
                </p>
              </div>
            </RevealStaggerItem>

            <RevealStaggerItem index={1}>
              <div className="rounded-[16px] bg-forest p-4 text-ink-on-dark">
                <p className="text-xs font-bold text-lime">Balasan Jemi</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-on-dark">
                  Kuota cabai rawit Pujon sudah padat (94,9%). Kubis dan kentang
                  dataran tinggi masih di Zona Hijau dengan permintaan mitra
                  tinggi bulan ini.
                </p>
              </div>
            </RevealStaggerItem>
          </div>
        </div>
      </section>

      {/* 10. FAQ & Glosarium Singkat */}
      <section
        id="tentang-tanaruva"
        className="mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-8 sm:py-16"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div>
              <p className="text-xs font-bold tracking-wider text-forest uppercase">
                TANYA JAWAB DAN GLOSARIUM
              </p>
              <SplitHeading
                text="Yang sering ditanyakan."
                as="h2"
                className="mt-2 font-display text-3xl font-bold leading-tight text-ink sm:text-[38px]"
              />
              <p className="mt-2 text-base text-ink-muted">
                Istilah penting dan jawaban cepat seputar Tanaruva.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-[24px] bg-surface p-6 shadow-card-sm">
              <p className="text-xs font-bold tracking-wider text-forest uppercase">
                GLOSARIUM SINGKAT
              </p>
              <dl className="flex flex-col gap-3">
                {GLOSARIUM_SINGKAT.map((item, idx) => (
                  <RevealStaggerItem key={item.istilah} index={idx}>
                    <div className="rounded-[14px] bg-surface-soft px-4 py-3">
                      <dt className="text-sm font-bold text-ink">
                        {item.istilah}
                      </dt>
                      <dd className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                        {item.arti}
                      </dd>
                    </div>
                  </RevealStaggerItem>
                ))}
              </dl>
            </div>
          </div>

          <div className="lg:col-span-7">
            <FaqAccordion />
          </div>
        </div>
      </section>
    </main>
  );
}
