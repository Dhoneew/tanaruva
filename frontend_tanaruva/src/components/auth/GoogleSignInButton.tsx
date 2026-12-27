"use client";

import * as React from "react";
import { Button } from "@/components/ui";
import { googleIdTokenAuthAction } from "@/lib/auth-actions";
import { GoogleIcon } from "./GoogleIcon";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (opts: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: Record<string, string | number>
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  mode: "masuk" | "daftar";
  peranAwal?: string;
  nextPath?: string;
  tabIndex?: number;
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? "";

let gsiInitializedForClient = "";
let activeCredentialHandler:
  | ((response: { credential?: string }) => void)
  | null = null;

/**
 * Tombol Google OAuth 2.0 Produksi:
 * - Jika NEXT_PUBLIC_GOOGLE_CLIENT_ID terisi: memuat Google Identity Services (GSI)
 *   secara singleton (aman untuk 2 tombol di AuthSwitchShell) dan mengirim id_token asli
 *   ke backend untuk verifikasi kriptografis.
 * - Jika belum dikonfigurasi: menonaktifkan tombol dengan pesan jujur (zero simulasi).
 */
export function GoogleSignInButton({
  mode,
  peranAwal,
  nextPath,
  tabIndex = 0,
}: GoogleSignInButtonProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const handleCredential = React.useCallback(
    (response: { credential?: string }) => {
      const credential = response.credential;
      if (!credential) {
        setErrorMsg("Google tidak mengembalikan token autentikasi.");
        return;
      }
      setErrorMsg(null);
      startTransition(async () => {
        const res = await googleIdTokenAuthAction({
          idToken: credential,
          mode,
          peranAwal,
          nextPath,
        });
        if (res && !res.ok) {
          setErrorMsg(res.message);
        }
      });
    },
    [mode, peranAwal, nextPath]
  );

  React.useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !containerRef.current) return;

    let cancelled = false;

    const initGsi = () => {
      if (cancelled || !containerRef.current || !window.google?.accounts?.id) {
        return;
      }

      if (!activeCredentialHandler) {
        activeCredentialHandler = handleCredential;
      }

      if (gsiInitializedForClient !== GOOGLE_CLIENT_ID) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            activeCredentialHandler?.(response);
          },
        });
        gsiInitializedForClient = GOOGLE_CLIENT_ID;
      }

      containerRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        width: 340,
        text: mode === "daftar" ? "signup_with" : "signin_with",
        locale: "id",
      });
    };

    if (window.google?.accounts?.id) {
      initGsi();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", initGsi);
      return () => {
        cancelled = true;
        existingScript.removeEventListener("load", initGsi);
      };
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGsi;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [mode, handleCredential]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="flex flex-col gap-1.5">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          fullWidth
          disabled
          tabIndex={tabIndex}
          title="Aktifkan dengan mengisi GOOGLE_CLIENT_ID dan NEXT_PUBLIC_GOOGLE_CLIENT_ID"
        >
          <GoogleIcon className="h-4 w-4 opacity-60" />
          {mode === "daftar" ? "Daftar dengan Google" : "Masuk dengan Google"}
        </Button>
        <p className="text-center text-[11px] text-ink-muted">
          OAuth Google aktif otomatis setelah Client ID dikonfigurasi. Gunakan
          email &amp; kata sandi di atas.
        </p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col items-center gap-2"
      onPointerDown={() => {
        activeCredentialHandler = handleCredential;
      }}
      onFocus={() => {
        activeCredentialHandler = handleCredential;
      }}
    >
      <div
        ref={containerRef}
        className="flex min-h-11 w-full items-center justify-center"
        aria-busy={isPending}
      />
      {isPending ? (
        <p className="text-xs font-medium text-forest">
          Memverifikasi akun Google Anda...
        </p>
      ) : null}
      {errorMsg ? (
        <p role="alert" className="text-center text-xs font-medium text-penuh-text">
          {errorMsg}
        </p>
      ) : null}
    </div>
  );
}
