"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, User } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui";
import {
  googleAuthAction,
  registerAccountAction,
  type AuthFormState,
} from "@/lib/auth-actions";
import { GoogleIcon } from "./GoogleIcon";

const INITIAL_STATE: AuthFormState = { status: "idle" };

export function DaftarForm({ peranAwal }: { peranAwal?: string }) {
  const [state, formAction, isPending] = React.useActionState(
    registerAccountAction,
    INITIAL_STATE
  );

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

      {/* Kartu Registrasi Borderless (#FFFBF5) dengan Panel Kanan Hijau Hutan (#1E4D16) */}
      <div className="grid w-full max-w-[940px] grid-cols-1 overflow-hidden rounded-[28px] bg-surface shadow-modal md:grid-cols-12">
        {/* Panel Kiri Form Daftar */}
        <section className="order-2 flex flex-col justify-center p-7 sm:p-10 md:order-1 md:col-span-7 md:px-12">
          <div className="mx-auto flex w-full max-w-[380px] flex-col">
            <h1 className="text-center font-display text-3xl font-bold text-ink">
              Daftar Akun
            </h1>
            <p className="mt-2 text-center text-sm text-ink-muted">
              Setelah daftar, Anda dapat memilih peran Petani, Mitra Serap, atau
              Pemantau.
            </p>

            {state.formError ? (
              <div
                role="alert"
                className="mt-4 rounded-[14px] bg-penuh-bg px-4 py-3 text-xs font-semibold text-penuh-text"
              >
                {state.formError}
              </div>
            ) : null}

            <form action={formAction} noValidate className="mt-5 flex flex-col gap-4">
              {peranAwal ? (
                <input type="hidden" name="peranAwal" value={peranAwal} />
              ) : null}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="daftar-nama"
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
                    id="daftar-nama"
                    name="namaLengkap"
                    type="text"
                    autoComplete="name"
                    required
                    defaultValue=""
                    placeholder="Contoh: Slamet Widodo"
                    aria-invalid={Boolean(state.fieldErrors?.namaLengkap)}
                    className="min-h-12 w-full rounded-full bg-surface-soft pr-4 pl-11 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                  />
                </div>
                {state.fieldErrors?.namaLengkap ? (
                  <p className="px-2 text-xs font-medium text-penuh-text">
                    {state.fieldErrors.namaLengkap}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="daftar-email"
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
                    id="daftar-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    defaultValue=""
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
                  htmlFor="daftar-password"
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
                    id="daftar-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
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

              <label className="flex min-h-11 cursor-pointer items-start gap-2.5 pt-1 text-xs leading-relaxed text-forest">
                <input
                  type="checkbox"
                  name="setujuPrivasi"
                  defaultChecked
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-forest"
                />
                <span>Saya menyetujui kebijakan privasi data Tanaruva.</span>
              </label>
              {state.fieldErrors?.setujuPrivasi ? (
                <p className="px-2 text-xs font-medium text-penuh-text">
                  {state.fieldErrors.setujuPrivasi}
                </p>
              ) : null}

              {/* Tombol Daftar: 100% lebar seragam dengan tombol Daftar dengan Google */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isPending}
                loadingLabel="Menyiapkan akun..."
              >
                Daftar
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-divider" />
              <span className="text-xs text-ink-muted">
                Atau daftar dengan akun Google
              </span>
              <span className="h-px flex-1 bg-divider" />
            </div>

            <form action={googleAuthAction}>
              <input type="hidden" name="mode" value="daftar" />
              {peranAwal ? (
                <input type="hidden" name="peranAwal" value={peranAwal} />
              ) : null}
              <Button type="submit" variant="secondary" size="lg" fullWidth>
                <GoogleIcon className="h-4 w-4" />
                Daftar dengan Google
              </Button>
            </form>
          </div>
        </section>

        {/* Panel Kanan Hijau Tua (#1E4D16) */}
        <section className="relative order-1 flex flex-col justify-between gap-8 overflow-hidden bg-forest p-8 text-ink-on-dark sm:p-10 md:order-2 md:col-span-5 md:rounded-l-[72px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-leaf/25"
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
              Sudah punya akun?
            </h2>
            <p className="text-sm leading-relaxed text-ink-on-dark-muted">
              Masuk untuk melanjutkan rencana tanam, catatan panen, dan pantauan
              wilayah Anda.
            </p>
            <Link
              href="/masuk"
              className={buttonVariants({
                variant: "light-outline",
                size: "md",
                className: "mt-1 px-7",
              })}
            >
              Masuk Sekarang
            </Link>
          </div>

          <p className="relative z-10 text-xs text-ink-on-dark-muted">
            Pilih peran setelah daftar di halaman Onboarding
          </p>
        </section>
      </div>
    </div>
  );
}
