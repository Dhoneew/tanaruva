import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <section className="w-full max-w-lg rounded-[24px] bg-surface p-8 text-left shadow-card">
        <span className="inline-flex items-center rounded-full bg-aman-bg px-3 py-1 text-xs font-bold tracking-wide text-forest">
          HALAMAN TIDAK DITEMUKAN · 404
        </span>
        <h1 className="mt-4 font-display text-[28px] font-bold leading-tight text-ink">
          Alamat yang Anda tuju tidak tersedia di Tanaruva.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          Tautan mungkin sudah berubah atau belum dibuat. Anda dapat kembali ke
          Beranda atau langsung memantau kuota tanam 33 kecamatan di Peta Pangan.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-surface shadow-btn transition-opacity hover:opacity-90"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href="/peta-pangan"
            className="inline-flex min-h-11 items-center justify-center rounded-full border-[1.5px] border-ink bg-transparent px-6 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft"
          >
            Buka Peta Pangan
          </Link>
        </div>
      </section>
    </main>
  );
}
