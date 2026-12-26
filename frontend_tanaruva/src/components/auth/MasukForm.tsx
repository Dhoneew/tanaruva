"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Lock, Mail } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui";
import {
  googleAuthAction,
  loginWithEmailAction,
  type AuthFormState,
} from "@/lib/auth-actions";
import { GoogleIcon } from "./GoogleIcon";

const INITIAL_STATE: AuthFormState = { status: "idle" };

const DEMO_ACCOUNTS = [
  { label: "Petani (Pujon)", email: "pak.slamet@pujon.id" },
  { label: "Mitra Serap", email: "pengadaan@pangansejahtera.id" },
  { label: "Pemantau DTPHP", email: "hendra@dtphp.malangkab.go.id" },
] as const;

export function MasukForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction, isPending] = React.useActionState(
    loginWithEmailAction,
    INITIAL_STATE
  );
  const [email, setEmail] = React.useState("pak.slamet@pujon.id");
  const [password, setPassword] = React.useState("tanaruva2026");

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-4 flex w-full max-w-[940px] items-center justify-between">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest transition-opacity hover:opacity-80"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>

      {/* Kartu Auth Switch Borderless (#FFFBF5) dengan Panel Hijau Hutan (#1E4D16) */}
      <div className="grid w-full max-w-[940px] grid-cols-1 overflow-hidden rounded-[28px] bg-surface shadow-modal md:grid-cols-12">
        {/* Panel Kiri Hijau Tua (#1E4D16) */}
        <section className="relative flex flex-col justify-between gap-8 overflow-hidden bg-forest p-8 text-ink-on-dark sm:p-10 md:col-span-5 md:rounded-r-[72px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-leaf/25"
          />
          <Link
            href="/"
            className="relative z-10 inline-flex w-fit items-center gap-2.5"
          >
            <Image
              src="/images/tanaruva-logo.png"
              alt="Logo Tanaruva"
              width={32}
              height={30}
              sizes="32px"
              className="h-8 w-auto object-contain"
            />
            <span className="font-display text-2xl font-extrabold tracking-tight text-ink-on-dark">
              tanaruva
            </span>
          </Link>

          <div className="relative z-10 flex flex-col items-start gap-4">
            <h2 className="font-display text-3xl font-bold leading-tight text-ink-on-dark">
              Baru di Tanaruva?
            </h2>
            <p className="text-sm leading-relaxed text-ink-on-dark-muted">
              Daftar untuk cek kuota tanam 33 kecamatan, pantauan cuaca, dan
              penawaran pembeli panen.
            </p>
            <Link
              href="/daftar"
              className={buttonVariants({
                variant: "light-outline",
                size: "md",
                className: "mt-1 px-7",
              })}
            >
              Daftar Akun
            </Link>
          </div>

          <p className="relative z-10 text-xs text-ink-on-dark-muted">
            Ekosistem Pertanian Digital Kabupaten Malang
          </p>
        </section>

        {/* Panel Kanan Form Masuk */}
        <section className="flex flex-col justify-center p-7 sm:p-10 md:col-span-7 md:px-12">
          <div className="mx-auto flex w-full max-w-[380px] flex-col">
            <h1 className="text-center font-display text-3xl font-bold text-ink">
              Masuk
            </h1>
            <p className="mt-2 text-center text-sm text-ink-muted">
              Gunakan akun terdaftar untuk membuka dasbor Anda.
            </p>

            {/* Isi Cepat Akun Demo */}
            <div className="mt-5 flex flex-col gap-2 rounded-[16px] bg-surface-soft p-3.5">
              <p className="text-[11px] font-bold tracking-wider text-forest uppercase">
                Isi Cepat Akun Demo
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_ACCOUNTS.map((acc) => {
                  const selected = email === acc.email;
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword("tanaruva2026");
                      }}
                      className={[
                        "inline-flex min-h-9 items-center rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer",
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

            {state.formError ? (
              <div
                role="alert"
                className="mt-4 rounded-[14px] bg-penuh-bg px-4 py-3 text-xs font-semibold text-penuh-text"
              >
                {state.formError}
              </div>
            ) : null}

            <form action={formAction} noValidate className="mt-5 flex flex-col gap-4">
              {nextPath ? (
                <input type="hidden" name="next" value={nextPath} />
              ) : null}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="masuk-email"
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
                    id="masuk-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="pak.slamet@pujon.id"
                    aria-invalid={Boolean(state.fieldErrors?.email)}
                    className="min-h-12 w-full rounded-full bg-surface-soft pr-4 pl-11 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                  />
                </div>
                {state.fieldErrors?.email ? (
                  <p className="px-2 text-xs font-medium text-penuh-text">
                    {state.fieldErrors.email}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="masuk-password"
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
                    id="masuk-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    aria-invalid={Boolean(state.fieldErrors?.password)}
                    className="min-h-12 w-full rounded-full bg-surface-soft pr-4 pl-11 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                  />
                </div>
                {state.fieldErrors?.password ? (
                  <p className="px-2 text-xs font-medium text-penuh-text">
                    {state.fieldErrors.password}
                  </p>
                ) : null}
              </div>

              {/* Tombol Masuk: 100% lebar seragam dengan tombol Google */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isPending}
                loadingLabel="Memverifikasi akun..."
                className="mt-1"
              >
                Masuk
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-divider" />
              <span className="text-xs text-ink-muted">
                Atau masuk dengan akun Google
              </span>
              <span className="h-px flex-1 bg-divider" />
            </div>

            <form action={googleAuthAction}>
              <input type="hidden" name="mode" value="masuk" />
              {nextPath ? (
                <input type="hidden" name="next" value={nextPath} />
              ) : null}
              <Button type="submit" variant="secondary" size="lg" fullWidth>
                <GoogleIcon className="h-4 w-4" />
                Masuk dengan Google
              </Button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
