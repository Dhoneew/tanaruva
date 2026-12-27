"use client";

import * as React from "react";
import { Button, StatusBadge, Toast } from "@/components/ui";
import { simpanProfilPetaniAction } from "@/lib/actions/petani-actions";
import type { DasborActionState } from "@/lib/actions/shared";
import type { UserProfile } from "@/lib/domain";

const INITIAL_STATE: DasborActionState = { status: "idle" };

export function ProfilPetaniClient({ profile }: { profile: UserProfile }) {
  const [state, formAction, isPending] = React.useActionState(
    simpanProfilPetaniAction,
    INITIAL_STATE
  );
  const [dismissedKey, setDismissedKey] = React.useState("");
  const toastKey =
    state.status !== "idle" ? `${state.status}-${state.title}` : "";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
          Profil &amp; Privasi Akun Petani
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kelola data diri, kelompok tani, serta kontrol penyamaran kontak
          WhatsApp di Peta Pangan publik.
        </p>
      </div>

      <section className="max-w-3xl rounded-[24px] bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center gap-4 border-b border-divider pb-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest font-display text-lg font-bold text-surface">
            {profile.inisial}
          </div>
          <div>
            <p className="font-display text-xl font-bold text-ink">
              {profile.nama}
            </p>
            <p className="text-xs text-ink-muted">{profile.email}</p>
            <div className="mt-1.5">
              <StatusBadge tone="aman" size="sm">
                {profile.badgeVerifikasi}
              </StatusBadge>
            </div>
          </div>
        </div>

        <form action={formAction} noValidate className="mt-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pp-nama" className="text-xs font-bold text-ink">
                Nama Lengkap Petani
              </label>
              <input
                id="pp-nama"
                name="nama"
                type="text"
                defaultValue={profile.nama}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
              />
              {state.fieldErrors?.nama ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {state.fieldErrors.nama}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pp-gapoktan" className="text-xs font-bold text-ink">
                Nama Kelompok Tani / Gapoktan
              </label>
              <input
                id="pp-gapoktan"
                name="gapoktan"
                type="text"
                defaultValue={profile.organisasi}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pp-kec" className="text-xs font-bold text-ink">
                Kecamatan Domisili
              </label>
              <input
                id="pp-kec"
                name="kecamatan"
                type="text"
                defaultValue={profile.wilayah}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink focus:outline-2 focus:outline-forest"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pp-wa" className="text-xs font-bold text-ink">
                Nomor WhatsApp Aktif
              </label>
              <input
                id="pp-wa"
                name="whatsapp"
                type="tel"
                defaultValue={profile.whatsapp}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink tabular-nums focus:outline-2 focus:outline-forest"
              />
              {state.fieldErrors?.whatsapp ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {state.fieldErrors.whatsapp}
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-[16px] bg-aman-soft px-4 py-3.5 text-xs leading-relaxed text-forest">
            Perlindungan privasi aktif: nomor WhatsApp Anda disamarkan pada Peta
            Pangan publik dan hanya dibuka kepada Mitra Serap setelah Anda
            menyetujui tawaran pembelian.
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isPending}
              loadingLabel="Menyimpan..."
            >
              Simpan Profil
            </Button>
          </div>
        </form>
      </section>

      <Toast
        open={Boolean(toastKey) && dismissedKey !== toastKey}
        variant={state.status === "error" ? "error" : "success"}
        title={state.title ?? ""}
        description={state.message ?? ""}
        onClose={() => setDismissedKey(toastKey)}
      />
    </div>
  );
}
