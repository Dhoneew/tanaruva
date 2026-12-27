"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, StatusBadge, buttonVariants } from "@/components/ui";
import { reportError } from "@/lib/telemetry";

interface AuthErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AuthError({ error, reset }: AuthErrorProps) {
  useEffect(() => {
    reportError("AuthError", error, { digest: error.digest });
  }, [error]);

  return (
    <section className="w-full max-w-md rounded-[24px] bg-surface p-8 shadow-modal">
      <StatusBadge tone="penuh" size="sm">
        Kendala Autentikasi
      </StatusBadge>
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">
        Proses masuk atau pendaftaran terganggu.
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        Tidak ada perubahan yang tersimpan. Silakan coba lagi atau kembali ke
        Beranda.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="primary" onClick={reset}>
          Coba Lagi
        </Button>
        <Link
          href="/"
          className={buttonVariants({ variant: "secondary", size: "md" })}
        >
          Ke Beranda
        </Link>
      </div>
    </section>
  );
}
