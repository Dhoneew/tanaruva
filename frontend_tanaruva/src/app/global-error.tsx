"use client";

import Link from "next/link";
import { useEffect } from "react";
import { reportError } from "@/lib/telemetry";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    reportError("GlobalError", error, { digest: error.digest });
  }, [error]);

  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          backgroundColor: "#E5ECDD",
          color: "#11120D",
          fontFamily: "Inter, system-ui, sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <main
          style={{
            width: "100%",
            maxWidth: "520px",
            backgroundColor: "#FFFBF5",
            borderRadius: "24px",
            padding: "32px",
            boxShadow: "0 14px 34px 0 rgba(17, 18, 13, 0.14)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "9999px",
              backgroundColor: "#FCE8E6",
              color: "#A82014",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            Kendala Sistem Sementara
          </span>
          <h1
            style={{
              marginTop: "16px",
              marginBottom: "8px",
              fontFamily: "Poppins, system-ui, sans-serif",
              fontSize: "24px",
              fontWeight: 700,
              lineHeight: 1.25,
              color: "#11120D",
            }}
          >
            Layanan Tanaruva sedang memuat ulang.
          </h1>
          <p
            style={{
              marginTop: 0,
              marginBottom: "24px",
              fontSize: "14px",
              lineHeight: 1.6,
              color: "#4B5E46",
            }}
          >
            Data lahan, rencana tanam, dan kesepakatan Anda tetap aman. Muat
            ulang halaman ini untuk melanjutkan.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            <button
              type="button"
              onClick={reset}
              style={{
                minHeight: "44px",
                padding: "0 24px",
                borderRadius: "9999px",
                border: "none",
                backgroundColor: "#11120D",
                color: "#FFFBF5",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Muat Ulang Halaman
            </button>
            <Link
              href="/"
              style={{
                minHeight: "44px",
                padding: "0 24px",
                borderRadius: "9999px",
                border: "1.5px solid #11120D",
                backgroundColor: "transparent",
                color: "#11120D",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Ke Beranda
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
