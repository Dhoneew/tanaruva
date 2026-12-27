"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Button,
  IconKebutuhanPratanam,
  IconPerencanaTanam,
  IconVerifikasiLapangan,
  StatusBadge,
  TanaruvaSelect,
  Toast,
} from "@/components/ui";
import {
  ajukanAksesPemantauAction,
  completeOnboardingAction,
  verifyKodeInstansiAction,
  type AuthFormState,
} from "@/lib/auth-actions";
import type { UserRole } from "@/lib/domain";
import { KECAMATAN_MALANG_33 } from "@/lib/public-data";

const INITIAL_STATE: AuthFormState = { status: "idle" };

interface OnboardingFlowProps {
  initialRole?: UserRole;
  initialNama?: string;
}

const ROLE_OPTIONS = [
  {
    id: "petani" as const,
    badge: "HULU, LANGSUNG AKTIF",
    badgeActive: "DIPILIH, LANGSUNG AKTIF",
    title: "Petani",
    desc: "Cek kuota, rencanakan tanam, dan tawarkan hasil panen.",
    selectLabel: "Pilih: Petani",
    selectedLabel: "Peran Dipilih: Petani",
    Icon: IconPerencanaTanam,
  },
  {
    id: "mitra_serap" as const,
    badge: "HILIR, VERIFIKASI DTPHP",
    badgeActive: "DIPILIH, VERIFIKASI DTPHP",
    title: "Mitra Serap",
    desc: "Pasang kebutuhan pratanam dan cari panen siap serap.",
    selectLabel: "Pilih: Mitra Serap",
    selectedLabel: "Peran Dipilih: Mitra Serap",
    Icon: IconKebutuhanPratanam,
  },
  {
    id: "pemantau" as const,
    badge: "MAKRO, PERLU KODE INSTANSI",
    badgeActive: "DIPILIH, PERLU KODE INSTANSI",
    title: "Pemantau Dinas & PPL",
    desc: "Verifikasi lahan, pantau neraca pangan, dan atur kuota aman.",
    selectLabel: "Pilih: Pemantau",
    selectedLabel: "Peran Dipilih: Pemantau",
    Icon: IconVerifikasiLapangan,
  },
] as const;

export function OnboardingFlow({
  initialRole = "petani",
  initialNama = "",
}: OnboardingFlowProps) {
  const [role, setRole] = React.useState<UserRole>(initialRole);
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [kodeInstansi, setKodeInstansi] = React.useState("");
  const [kodeResult, setKodeResult] = React.useState<{
    status: "idle" | "valid" | "invalid";
    message: string;
  }>({ status: "idle", message: "" });
  const [isVerifyingKode, startVerifyKode] = React.useTransition();
  const [isRequestingAccess, startRequestAccess] = React.useTransition();
  const [adminToast, setAdminToast] = React.useState<{
    open: boolean;
    variant: "success" | "error";
    title: string;
    description: string;
  }>({
    open: false,
    variant: "success",
    title: "",
    description: "",
  });

  const [state, formAction, isPending] = React.useActionState(
    completeOnboardingAction,
    INITIAL_STATE
  );

  const handleVerifyKode = () => {
    startVerifyKode(async () => {
      const res = await verifyKodeInstansiAction(kodeInstansi);
      setKodeResult({
        status: res.valid ? "valid" : "invalid",
        message: res.message,
      });
    });
  };

  const handleRequestAdminAccess = () => {
    const orgEl = document.getElementById("onb-org") as HTMLInputElement | null;
    const waEl = document.getElementById("onb-wa") as HTMLInputElement | null;
    const wilEl = document.getElementById(
      "onb-wilayah"
    ) as HTMLInputElement | null;

    startRequestAccess(async () => {
      const res = await ajukanAksesPemantauAction({
        organisasi: orgEl?.value,
        whatsapp: waEl?.value,
        wilayah: wilEl?.value,
      });
      setAdminToast({
        open: true,
        variant: res.ok ? "success" : "error",
        title: res.title,
        description: res.message,
      });
    });
  };

  const step2Label =
    role === "pemantau"
      ? "2. Validasi Instansi"
      : role === "mitra_serap"
      ? "2. Profil Mitra Serap"
      : "2. Data Profil";

  const step3Label =
    role === "pemantau"
      ? "3. Dasbor Pemantau"
      : role === "mitra_serap"
      ? "3. Dasbor Mitra"
      : "3. Masuk Dasbor";

  return (
    <div className="flex flex-1 flex-col bg-canvas">
      {/* Topbar Onboarding Seragam dengan Logo Tunas & Stepper 3-Langkah */}
      <header className="w-full px-4 py-5 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/tanaruva-logo.png"
              alt="Logo Tanaruva"
              width={34}
              height={32}
              sizes="34px"
              className="h-8 w-auto object-contain"
            />
            <span className="font-display text-2xl font-extrabold tracking-tight text-ink">
              tanaruva
            </span>
          </Link>

          <ol
            aria-label="Tahapan onboarding"
            className="flex flex-wrap items-center gap-1 rounded-full bg-surface p-1.5 shadow-card-sm"
          >
            {[
              { num: 1 as const, label: "1. Pilih Peran" },
              { num: 2 as const, label: step2Label },
              { num: 3 as const, label: step3Label },
            ].map((item) => {
              const active = step === item.num;
              return (
                <li key={item.num}>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.num !== 3) setStep(item.num);
                    }}
                    className={[
                      "inline-flex min-h-9 items-center rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                      active
                        ? "bg-ink text-surface"
                        : "text-ink-muted hover:text-ink",
                    ].join(" ")}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ol>

          <StatusBadge tone="aman" size="md">
            Langkah {step} dari 3
          </StatusBadge>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 pt-2 pb-14 sm:px-8">
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-[36px]">
            Pilih peran Anda di ekosistem Tanaruva.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
            Langkah 1: Pilih satu peran di bawah, lalu lengkapi profil singkat
            untuk langsung masuk dasbor.
          </p>
        </div>

        {/* 3 Kartu Peran */}
        <section
          aria-label="Pilihan peran Tanaruva"
          className="grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          {ROLE_OPTIONS.map((opt) => {
            const isSelected = role === opt.id;
            const Icon = opt.Icon;
            return (
              <article
                key={opt.id}
                className={[
                  "flex flex-col justify-between gap-5 rounded-[24px] p-6 transition-all",
                  isSelected
                    ? "bg-aman-soft shadow-card ring-2 ring-forest/20"
                    : "bg-surface shadow-card-sm",
                ].join(" ")}
              >
                <div className="flex flex-col items-start gap-3">
                  <Icon size={44} />
                  <StatusBadge tone="aman" size="sm">
                    {isSelected ? opt.badgeActive : opt.badge}
                  </StatusBadge>
                  <h2 className="font-display text-2xl font-bold text-ink">
                    {opt.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {opt.desc}
                  </p>
                </div>

                {isSelected ? (
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-sage px-5 text-sm font-bold text-forest cursor-pointer"
                  >
                    {opt.selectedLabel}
                  </button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={() => {
                      setRole(opt.id);
                      setStep(2);
                    }}
                  >
                    {opt.selectLabel}
                  </Button>
                )}
              </article>
            );
          })}
        </section>

        {/* Form Lengkap Profil + Validasi Kode Instansi Live ke DB */}
        <form
          action={formAction}
          onFocus={() => {
            if (step === 1) setStep(2);
          }}
          noValidate
          className="flex flex-col gap-6"
        >
          <input type="hidden" name="peran" value={role} />

          {role === "pemantau" ? (
            <section className="flex flex-col gap-4 rounded-[24px] bg-aman-soft p-6 shadow-card-sm sm:p-7">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">
                  Kode Akses Instansi Pemantau
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Masukkan kode resmi yang diterbitkan DTPHP Kabupaten Malang
                  untuk mencegah akun publik mengubah verifikasi atau kuota
                  makro wilayah.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  id="kode-instansi"
                  name="kodeInstansi"
                  type="text"
                  value={kodeInstansi}
                  onChange={(e) => {
                    setKodeInstansi(e.target.value.toUpperCase());
                    setKodeResult({ status: "idle", message: "" });
                  }}
                  placeholder="Contoh: MLG-DTPHP-2026-XXXX"
                  aria-label="Kode Akses Instansi Pemantau"
                  className="min-h-12 flex-1 rounded-full bg-surface px-5 text-sm font-bold tracking-wide text-ink tabular-nums placeholder:font-normal placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                />
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    isLoading={isVerifyingKode}
                    loadingLabel="Memeriksa..."
                    onClick={handleVerifyKode}
                  >
                    Verifikasi Kode Instansi
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    isLoading={isRequestingAccess}
                    loadingLabel="Mengirim..."
                    onClick={handleRequestAdminAccess}
                  >
                    Ajukan Akses Admin
                  </Button>
                </div>
              </div>

              {kodeResult.status === "valid" ? (
                <p className="text-xs font-bold text-forest">
                  {kodeResult.message}
                </p>
              ) : kodeResult.status === "invalid" ||
                state.fieldErrors?.kodeInstansi ? (
                <p className="text-xs font-bold text-penuh-text">
                  {state.fieldErrors?.kodeInstansi ?? kodeResult.message}
                </p>
              ) : null}
            </section>
          ) : null}

          <section className="flex flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-card sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">
                  {role === "petani"
                    ? "Lengkapi Profil Petani & Kelompok Tani"
                    : role === "mitra_serap"
                    ? "Lengkapi Profil Usaha Mitra Serap"
                    : "Lengkapi Profil Petugas Pemantau"}
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {role === "petani"
                    ? "Nomor WhatsApp disamarkan di peta publik dan hanya tampil saat Anda terima tawaran."
                    : role === "mitra_serap"
                    ? "Profil usaha Anda akan ditinjau Pemantau DTPHP dan tampil bagi petani saat mencocokkan jadwal panen."
                    : "Khusus petugas DTPHP dan penyuluh Kabupaten Malang untuk menjaga akurasi data."}
                </p>
              </div>
            </div>

            {state.formError ? (
              <div
                role="alert"
                className="rounded-[14px] bg-penuh-bg px-4 py-3 text-xs font-semibold text-penuh-text"
              >
                {state.formError}
              </div>
            ) : null}

            <div key={role} className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-nama"
                  className="text-xs font-bold text-ink"
                >
                  {role === "mitra_serap"
                    ? "Nama Usaha / Organisasi"
                    : "Nama Lengkap"}
                </label>
                <input
                  id="onb-nama"
                  name="namaLengkap"
                  type="text"
                  required
                  defaultValue={initialNama}
                  placeholder={
                    role === "mitra_serap"
                      ? "Contoh: CV Pangan Sejahtera"
                      : "Masukkan nama lengkap Anda"
                  }
                  className="min-h-12 w-full rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                />
                {state.fieldErrors?.namaLengkap ? (
                  <p className="text-xs font-medium text-penuh-text">
                    {state.fieldErrors.namaLengkap}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-wilayah"
                  className="text-xs font-bold text-ink"
                >
                  {role === "petani"
                    ? "Kecamatan Lahan Utama"
                    : role === "mitra_serap"
                    ? "Wilayah Operasi Serapan"
                    : "Kecamatan Domisili / Tugas"}
                </label>
                {role === "petani" ? (
                  <TanaruvaSelect
                    id="onb-wilayah"
                    name="wilayah"
                    ariaLabel="Kecamatan Lahan Utama"
                    defaultValue="Pujon"
                    options={KECAMATAN_MALANG_33.map((k) => ({
                      value: k.nama,
                      label: `Kec. ${k.nama}, Kab. Malang`,
                    }))}
                  />
                ) : (
                  <input
                    id="onb-wilayah"
                    name="wilayah"
                    type="text"
                    required
                    defaultValue=""
                    placeholder={
                      role === "mitra_serap"
                        ? "Contoh: Pujon, Dau, Kepanjen"
                        : "Contoh: 33 Kecamatan Kabupaten Malang"
                    }
                    className="min-h-12 w-full rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                  />
                )}
                {state.fieldErrors?.wilayah ? (
                  <p className="text-xs font-medium text-penuh-text">
                    {state.fieldErrors.wilayah}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-wa"
                  className="text-xs font-bold text-ink"
                >
                  {role === "mitra_serap"
                    ? "Nomor WhatsApp Pengadaan"
                    : "Nomor WhatsApp Aktif"}
                </label>
                <input
                  id="onb-wa"
                  name="whatsapp"
                  type="tel"
                  required
                  defaultValue=""
                  placeholder="Contoh: +62 812-3456-7890"
                  className="min-h-12 w-full rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink tabular-nums placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                />
                {state.fieldErrors?.whatsapp ? (
                  <p className="text-xs font-medium text-penuh-text">
                    {state.fieldErrors.whatsapp}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="onb-org"
                  className="text-xs font-bold text-ink"
                >
                  {role === "petani"
                    ? "Nama Kelompok Tani / Gapoktan (opsional)"
                    : role === "mitra_serap"
                    ? "Jenis Pembeli / Usaha"
                    : "Unit Instansi atau NIP Petugas"}
                </label>
                <input
                  id="onb-org"
                  name="organisasi"
                  type="text"
                  defaultValue=""
                  placeholder={
                    role === "petani"
                      ? "Contoh: Gapoktan Tani Maju"
                      : role === "mitra_serap"
                      ? "Contoh: Grosir & Pengolahan Hortikultura"
                      : "Contoh: DTPHP Kab. Malang / NIP"
                  }
                  className="min-h-12 w-full rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                />
              </div>

              <div className="flex items-end">
                <p className="text-xs leading-relaxed text-forest">
                  {role === "pemantau"
                    ? "Kode terverifikasi membuka akses Dasbor Pemantau, verifikasi lahan, dan kuota aman."
                    : "Setelah disimpan, akun langsung aktif dan diarahkan ke dasbor sesuai peran Anda."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isPending}
                loadingLabel="Menyimpan profil..."
              >
                Simpan Profil &amp; Masuk Dasbor
              </Button>
            </div>
          </section>
        </form>
      </main>

      <Toast
        open={adminToast.open}
        variant={adminToast.variant}
        badgeLabel={
          adminToast.variant === "success"
            ? "Pengajuan Akses Pemantau"
            : "Perlu Perhatian"
        }
        title={adminToast.title}
        description={adminToast.description}
        onClose={() => setAdminToast((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
