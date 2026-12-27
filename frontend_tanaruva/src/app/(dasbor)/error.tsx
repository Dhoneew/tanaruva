"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, StatusBadge, buttonVariants } from "@/components/ui";
import { reportError } from "@/lib/telemetry";

interface DasborErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DasborError({ error, reset }: DasborErrorProps) {
  useEffect(() => {
    reportError("DasborError", error, { digest: error.digest });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <section className="w-full max-w-lg rounded-[24px] bg-surface p-8 shadow-modal">
        <StatusBadge tone="penuh" size="sm">
          Kendala Memuat Dasbor
        </StatusBadge>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">
          Data dasbor belum dapat ditampilkan.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Data lahan, rencana tanam, dan transaksi Anda tetap tersimpan dengan
          aman. Coba muat ulang halaman ini.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="primary" onClick={reset}>
            Muat Ulang Dasbor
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
