"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, User } from "lucide-react";
import { Button } from "@/components/ui";
import {
  googleAuthAction,
  loginWithEmailAction,
  registerAccountAction,
  type AuthFormState,
} from "@/lib/auth-actions";
import { GoogleIcon } from "./GoogleIcon";
import styles from "./AuthSwitchShell.module.css";

const INITIAL_STATE: AuthFormState = { status: "idle" };

const DEMO_ACCOUNTS = [
  { label: "Petani (Pujon)", email: "pak.slamet@pujon.id" },
  { label: "Mitra Serap", email: "pengadaan@pangansejahtera.id" },
  { label: "Pemantau DTPHP", email: "hendra@dtphp.malangkab.go.id" },
] as const;

export interface AuthSwitchShellProps {
  initialMode: "masuk" | "daftar";
  nextPath?: string;
  peranAwal?: string;
}

export function AuthSwitchShell({
  initialMode,
  nextPath,
  peranAwal,
}: AuthSwitchShellProps) {
  const [isSignUp, setIsSignUp] = React.useState(initialMode === "daftar");

  // State form Masuk (Zod 4 + useActionState)
  const [masukState, masukFormAction, isMasukPending] = React.useActionState(
    loginWithEmailAction,
    INITIAL_STATE
  );
  const [masukEmail, setMasukEmail] = React.useState("pak.slamet@pujon.id");
  const [masukPassword, setMasukPassword] = React.useState("tanaruva2026");

  // State form Daftar (Zod 4 + useActionState)
  const [daftarState, daftarFormAction, isDaftarPending] = React.useActionState(
    registerAccountAction,
    INITIAL_STATE
  );

  const handleSwitchMode = (nextIsSignUp: boolean) => {
    setIsSignUp(nextIsSignUp);
    if (typeof window !== "undefined") {
      const targetUrl = nextIsSignUp
        ? peranAwal
          ? `/daftar?peran=${encodeURIComponent(peranAwal)}`
          : "/daftar"
        : nextPath
        ? `/masuk?next=${encodeURIComponent(nextPath)}`
        : "/masuk";
      window.history.replaceState(null, "", targetUrl);
      document.title = nextIsSignUp
        ? "Daftar Akun Baru · Tanaruva"
        : "Masuk Akun · Tanaruva";
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-canvas px-4 py-6 sm:px-6 sm:py-10">
      {/* Tautan Kembali ke Beranda */}
      <div className="mb-4 flex w-full max-w-[980px] items-center justify-between">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest transition-opacity hover:opacity-80"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>

      {/* Kartu AuthSwitch dengan animasi sapuan lingkaran Hijau Hutan */}
      <div
        className={[styles.shell, isSignUp ? styles.signUpMode : ""]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Lapisan Kedua Form (Masuk & Daftar) */}
        <div className={styles.formsLayer}>
          <div className={styles.formsTrack}>
            {/* PANEL FORM MASUK */}
            <section
              aria-hidden={isSignUp}
              aria-label="Formulir Masuk Akun"
              className={[styles.formPane, styles.masukPane].join(" ")}
            >
              <div className="mx-auto flex w-full max-w-[380px] flex-col">
                <h1 className="text-center font-display text-3xl font-bold text-ink">
                  Masuk
                </h1>
                <p className="mt-1.5 text-center text-sm text-ink-muted">
                  Gunakan akun terdaftar untuk membuka dasbor Anda.
                </p>

                {/* Isi Cepat 3 Akun Demo */}
                <div className="mt-4 flex flex-col gap-2 rounded-[16px] bg-surface-soft p-3.5">
                  <p className="text-[11px] font-bold tracking-wider text-forest uppercase">
                    Isi Cepat Akun Demo
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {DEMO_ACCOUNTS.map((acc) => {
                      const selected = masukEmail === acc.email;
                      return (
                        <button
                          key={acc.email}
                          type="button"
                          tabIndex={isSignUp ? -1 : 0}
                          onClick={() => {
                            setMasukEmail(acc.email);
                            setMasukPassword("tanaruva2026");
                          }}
                          className={[
                            "inline-flex min-h-11 items-center rounded-full px-3 text-xs font-semibold transition-colors sm:min-h-9 cursor-pointer",
                            selected
                              ? "bg-ink text-surface"
                              : "bg-surface text-ink shadow-card-sm hover:bg-surface-sage",
                          ].join(" ")}
                        >
                          {acc.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {masukState.formError ? (
                  <div
                    role="alert"
                    className="mt-3.5 rounded-[14px] bg-penuh-bg px-4 py-2.5 text-xs font-semibold text-penuh-text"
                  >
                    {masukState.formError}
                  </div>
                ) : null}

                <form
                  action={masukFormAction}
                  noValidate
                  className="mt-4 flex flex-col gap-3.5"
                >
                  {nextPath ? (
                    <input type="hidden" name="next" value={nextPath} />
                  ) : null}

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="auth-masuk-email"
                      className="text-xs font-semibold text-ink"
                    >
                      Alamat Email
                    </label>
                    <div className="relative flex items-center">
                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 h-4 w-4 text-ink-muted"
                      />
                      <input
                        id="auth-masuk-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        tabIndex={isSignUp ? -1 : 0}
                        value={masukEmail}
                        onChange={(e) => setMasukEmail(e.target.value)}
                        placeholder="pak.slamet@pujon.id"
                        aria-invalid={Boolean(masukState.fieldErrors?.email)}
                        className="min-h-12 w-full rounded-full bg-surface-soft pr-4 pl-11 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                      />
                    </div>
                    {masukState.fieldErrors?.email ? (
                      <p className="px-2 text-xs font-medium text-penuh-text">
                        {masukState.fieldErrors.email}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="auth-masuk-password"
                      className="text-xs font-semibold text-ink"
                    >
                      Kata Sandi
                    </label>
                    <div className="relative flex items-center">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 h-4 w-4 text-ink-muted"
                      />
                      <input
                        id="auth-masuk-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        tabIndex={isSignUp ? -1 : 0}
                        value={masukPassword}
                        onChange={(e) => setMasukPassword(e.target.value)}
                        placeholder="Minimal 8 karakter"
                        aria-invalid={Boolean(masukState.fieldErrors?.password)}
                        className="min-h-12 w-full rounded-full bg-surface-soft pr-4 pl-11 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                      />
                    </div>
                    {masukState.fieldErrors?.password ? (
                      <p className="px-2 text-xs font-medium text-penuh-text">
                        {masukState.fieldErrors.password}
                      </p>
                    ) : null}
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    tabIndex={isSignUp ? -1 : 0}
                    isLoading={isMasukPending}
                    loadingLabel="Memverifikasi akun..."
                    className="mt-1"
                  >
                    Masuk
                  </Button>
                </form>

                <div className="my-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-divider" />
                  <span className="text-xs text-ink-muted">
                    Atau masuk dengan Google
                  </span>
                  <span className="h-px flex-1 bg-divider" />
                </div>

                <form action={googleAuthAction}>
                  <input type="hidden" name="mode" value="masuk" />
                  {nextPath ? (
                    <input type="hidden" name="next" value={nextPath} />
                  ) : null}
                  <Button
                    type="submit"
                    variant="secondary"
                    size="lg"
                    fullWidth
                    tabIndex={isSignUp ? -1 : 0}
                  >
                    <GoogleIcon className="h-4 w-4" />
                    Masuk dengan Google
                  </Button>
                </form>
              </div>
            </section>

            {/* PANEL FORM DAFTAR */}
            <section
              aria-hidden={!isSignUp}
              aria-label="Formulir Daftar Akun Baru"
              className={[styles.formPane, styles.daftarPane].join(" ")}
            >
              <div className="mx-auto flex w-full max-w-[380px] flex-col">
                <h1 className="text-center font-display text-3xl font-bold text-ink">
                  Daftar Akun
                </h1>
                <p className="mt-1.5 text-center text-sm text-ink-muted">
                  Setelah daftar, pilih peran Petani, Mitra Serap, atau
                  Pemantau.
                </p>

                {daftarState.formError ? (
                  <div
                    role="alert"
                    className="mt-3.5 rounded-[14px] bg-penuh-bg px-4 py-2.5 text-xs font-semibold text-penuh-text"
                  >
                    {daftarState.formError}
                  </div>
                ) : null}

                <form
                  action={daftarFormAction}
                  noValidate
                  className="mt-4 flex flex-col gap-3"
                >
                  {peranAwal ? (
                    <input type="hidden" name="peranAwal" value={peranAwal} />
                  ) : null}

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="auth-daftar-nama"
                      className="text-xs font-semibold text-ink"
                    >
                      Nama Lengkap
                    </label>
                    <div className="relative flex items-center">
                      <User
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 h-4 w-4 text-ink-muted"
                      />
                      <input
                        id="auth-daftar-nama"
                        name="namaLengkap"
                        type="text"
                        autoComplete="name"
                        required
                        tabIndex={isSignUp ? 0 : -1}
                        defaultValue=""
                        placeholder="Contoh: Slamet Widodo"
                        aria-invalid={Boolean(
                          daftarState.fieldErrors?.namaLengkap
                        )}
                        className="min-h-12 w-full rounded-full bg-surface-soft pr-4 pl-11 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                      />
                    </div>
                    {daftarState.fieldErrors?.namaLengkap ? (
                      <p className="px-2 text-xs font-medium text-penuh-text">
                        {daftarState.fieldErrors.namaLengkap}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="auth-daftar-email"
                      className="text-xs font-semibold text-ink"
                    >
                      Alamat Email
                    </label>
                    <div className="relative flex items-center">
                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 h-4 w-4 text-ink-muted"
                      />
                      <input
                        id="auth-daftar-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        tabIndex={isSignUp ? 0 : -1}
                        defaultValue=""
                        placeholder="pak.slamet@pujon.id"
                        aria-invalid={Boolean(daftarState.fieldErrors?.email)}
                        className="min-h-12 w-full rounded-full bg-surface-soft pr-4 pl-11 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                      />
                    </div>
                    {daftarState.fieldErrors?.email ? (
                      <p className="px-2 text-xs font-medium text-penuh-text">
                        {daftarState.fieldErrors.email}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="auth-daftar-password"
                      className="text-xs font-semibold text-ink"
                    >
                      Kata Sandi
                    </label>
                    <div className="relative flex items-center">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 h-4 w-4 text-ink-muted"
                      />
                      <input
                        id="auth-daftar-password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        tabIndex={isSignUp ? 0 : -1}
                        placeholder="Minimal 8 karakter"
                        aria-invalid={Boolean(
                          daftarState.fieldErrors?.password
                        )}
                        className="min-h-12 w-full rounded-full bg-surface-soft pr-4 pl-11 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                      />
                    </div>
                    {daftarState.fieldErrors?.password ? (
                      <p className="px-2 text-xs font-medium text-penuh-text">
                        {daftarState.fieldErrors.password}
                      </p>
                    ) : null}
                  </div>

                  <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-xs leading-relaxed text-forest">
                    <input
                      type="checkbox"
                      name="setujuPrivasi"
                      defaultChecked
                      tabIndex={isSignUp ? 0 : -1}
                      className="h-4 w-4 shrink-0 rounded accent-forest"
                    />
                    <span>
                      Saya menyetujui kebijakan privasi data Tanaruva.
                    </span>
                  </label>
                  {daftarState.fieldErrors?.setujuPrivasi ? (
                    <p className="px-2 text-xs font-medium text-penuh-text">
                      {daftarState.fieldErrors.setujuPrivasi}
                    </p>
                  ) : null}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    tabIndex={isSignUp ? 0 : -1}
                    isLoading={isDaftarPending}
                    loadingLabel="Menyiapkan akun..."
                  >
                    Daftar
                  </Button>
                </form>

                <div className="my-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-divider" />
                  <span className="text-xs text-ink-muted">
                    Atau daftar dengan Google
                  </span>
                  <span className="h-px flex-1 bg-divider" />
                </div>

                <form action={googleAuthAction}>
                  <input type="hidden" name="mode" value="daftar" />
                  {peranAwal ? (
                    <input type="hidden" name="peranAwal" value={peranAwal} />
                  ) : null}
                  <Button
                    type="submit"
                    variant="secondary"
                    size="lg"
                    fullWidth
                    tabIndex={isSignUp ? 0 : -1}
                  >
                    <GoogleIcon className="h-4 w-4" />
                    Daftar dengan Google
                  </Button>
                </form>
              </div>
            </section>
          </div>
        </div>

        {/* Lapisan Panel Hijau Hutan Geser (Kiri saat Masuk, Kanan saat Daftar) */}
        <div className={styles.panelsLayer}>
          {/* Panel Kiri (Aktif saat mode Masuk) */}
          <div className={[styles.panel, styles.leftPanel].join(" ")}>
            <div className={styles.panelContent}>
              <Link
                href="/"
                tabIndex={isSignUp ? -1 : 0}
                className="inline-flex w-fit items-center gap-2.5"
              >
                <Image
                  src="/images/tanaruva-logo.png"
                  alt="Logo Tanaruva"
                  width={32}
                  height={30}
                  sizes="32px"
                  className="h-7 w-auto object-contain sm:h-8"
                />
                <span className="font-display text-xl font-extrabold tracking-tight text-ink-on-dark sm:text-2xl">
                  tanaruva
                </span>
              </Link>

              <div className={styles.panelCopy}>
                <h2 className="font-display text-2xl font-bold leading-tight text-ink-on-dark sm:text-3xl">
                  Baru di Tanaruva?
                </h2>
                <p className="max-w-[260px] text-xs leading-relaxed text-ink-on-dark-muted sm:text-sm">
                  Daftar untuk cek kuota tanam 33 kecamatan, pantauan cuaca, dan
                  penawaran pembeli panen.
                </p>
                <Button
                  type="button"
                  variant="light-outline"
                  size="md"
                  tabIndex={isSignUp ? -1 : 0}
                  onClick={() => handleSwitchMode(true)}
                  className="mt-1 px-7"
                >
                  Daftar Akun
                </Button>
                <p
                  className={[
                    styles.panelFooter,
                    "mt-3 max-w-[240px] text-left text-xs leading-relaxed text-sage",
                  ].join(" ")}
                >
                  Ekosistem Pertanian Digital Kabupaten Malang
                </p>
              </div>
            </div>
          </div>

          {/* Panel Kanan (Aktif saat mode Daftar) */}
          <div className={[styles.panel, styles.rightPanel].join(" ")}>
            <div className={styles.panelContent}>
              <Link
                href="/"
                tabIndex={isSignUp ? 0 : -1}
                className="inline-flex w-fit items-center gap-2.5"
              >
                <Image
                  src="/images/tanaruva-logo.png"
                  alt="Logo Tanaruva"
                  width={32}
                  height={30}
                  sizes="32px"
                  className="h-7 w-auto object-contain sm:h-8"
                />
                <span className="font-display text-xl font-extrabold tracking-tight text-ink-on-dark sm:text-2xl">
                  tanaruva
                </span>
              </Link>

              <div className={styles.panelCopy}>
                <h2 className="font-display text-2xl font-bold leading-tight text-ink-on-dark sm:text-3xl">
                  Sudah punya akun?
                </h2>
                <p className="max-w-[260px] text-xs leading-relaxed text-ink-on-dark-muted sm:text-sm">
                  Masuk untuk melanjutkan rencana tanam, catatan panen, dan
                  pantauan wilayah Anda.
                </p>
                <Button
                  type="button"
                  variant="light-outline"
                  size="md"
                  tabIndex={isSignUp ? 0 : -1}
                  onClick={() => handleSwitchMode(false)}
                  className="mt-1 px-7"
                >
                  Masuk Sekarang
                </Button>
                <p
                  className={[
                    styles.panelFooter,
                    "mt-3 ml-auto max-w-[240px] text-right text-xs leading-relaxed text-sage",
                  ].join(" ")}
                >
                  Pilih peran setelah daftar di halaman Onboarding
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
