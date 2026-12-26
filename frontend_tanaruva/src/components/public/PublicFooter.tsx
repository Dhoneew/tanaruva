import Link from "next/link";
import { WordmarkReveal } from "@/components/motion/TegalMentariMotion";

export function PublicFooter() {
  return (
    <footer className="mt-auto w-full px-3 pt-12 pb-4 sm:px-6 sm:pb-6">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-10 rounded-[28px] bg-forest px-6 pt-12 pb-8 text-ink-on-dark shadow-card sm:px-12 sm:pt-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Kolom Identitas */}
          <div className="flex flex-col gap-3 lg:col-span-4">
            <p className="font-display text-2xl font-bold leading-snug text-ink-on-dark">
              Tanam Tepat, Panen Terarah, Pangan Terjaga.
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-ink-on-dark-muted">
              Ekosistem pertanian digital Kabupaten Malang untuk 33 kecamatan
              yang menghubungkan petani, mitra serap, dan pemantau wilayah.
            </p>
          </div>

          {/* Navigasi Utama */}
          <div className="flex flex-col gap-3 lg:col-span-2">
            <h2 className="font-sans text-xs font-bold tracking-wider text-lime uppercase">
              Navigasi Utama
            </h2>
            <ul className="flex flex-col gap-2 text-sm text-ink-on-dark-muted">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-ink-on-dark"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/peta-pangan"
                  className="transition-colors hover:text-ink-on-dark"
                >
                  Peta Pangan
                </Link>
              </li>
              <li>
                <Link
                  href="/pustaka-tani"
                  className="transition-colors hover:text-ink-on-dark"
                >
                  Pustaka Tani
                </Link>
              </li>
            </ul>
          </div>

          {/* Akun Pengguna */}
          <div className="flex flex-col gap-3 lg:col-span-2">
            <h2 className="font-sans text-xs font-bold tracking-wider text-lime uppercase">
              Akun Pengguna
            </h2>
            <ul className="flex flex-col gap-2 text-sm text-ink-on-dark-muted">
              <li>
                <Link
                  href="/masuk"
                  className="transition-colors hover:text-ink-on-dark"
                >
                  Masuk
                </Link>
              </li>
              <li>
                <Link
                  href="/daftar"
                  className="transition-colors hover:text-ink-on-dark"
                >
                  Daftar
                </Link>
              </li>
              <li>
                <Link
                  href="/peta-pangan?view=tabel"
                  className="transition-colors hover:text-ink-on-dark"
                >
                  Mode Tabel Wilayah
                </Link>
              </li>
            </ul>
          </div>

          {/* Atribusi Sumber Data */}
          <div className="flex flex-col gap-3 lg:col-span-4">
            <h2 className="font-sans text-xs font-bold tracking-wider text-lime uppercase">
              Atribusi Sumber Data
            </h2>
            <p className="text-sm leading-relaxed text-ink-on-dark-muted">
              Sumber data rujukan wilayah dan harga acuan: BPS, DTPHP/KAMASUTA
              Kabupaten Malang, SISKAPERBAPO, dan BMKG.
            </p>
          </div>
        </div>

        {/* Wordmark Raksasa Khas Tanaruva (#BFD931) dengan pop-up huruf Tegal Mentari */}
        <div className="overflow-hidden border-t border-surface/15 pt-6">
          <WordmarkReveal
            text="tanaruva"
            className="font-display text-[clamp(56px,12vw,132px)] font-extrabold leading-[0.9] tracking-[-0.04em] text-lime select-none"
          />
        </div>

        {/* Baris Hak Cipta */}
        <div className="flex flex-col justify-between gap-2 text-xs text-ink-on-dark-muted sm:flex-row sm:items-center">
          <p>
            &copy; 2026 Tanaruva. Ekosistem Pertanian Digital Kabupaten Malang.
          </p>
          <p>
            Sumber rujukan data: BPS, DTPHP/KAMASUTA, SISKAPERBAPO, dan BMKG.
          </p>
        </div>
      </div>
    </footer>
  );
}
