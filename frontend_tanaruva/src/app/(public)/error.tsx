"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, StatusBadge, buttonVariants } from "@/components/ui";
import { reportError } from "@/lib/telemetry";

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function PublicError({ error, reset }: RouteErrorProps) {
  useEffect(() => {
    reportError("PublicError", error, { digest: error.digest });
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center bg-canvas px-4 py-16">
      <section className="w-full max-w-lg rounded-[24px] bg-surface p-8 shadow-card">
        <StatusBadge tone="penuh" size="sm">
          Gagal Memuat Halaman
        </StatusBadge>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">
          Terjadi kendala saat menampilkan halaman publik.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Periksa sambungan internet Anda lalu muat ulang halaman ini.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="primary" onClick={reset}>
            Coba Muat Ulang
          </Button>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </main>
  );
}
