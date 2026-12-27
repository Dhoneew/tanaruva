"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  ConfirmationModal,
  StatusBadge,
  Toast,
  type ToastVariant,
} from "@/components/ui";
import {
  ajukanHapusAkunMitraAction,
  simpanProfilMitraAction,
} from "@/lib/actions/mitra-actions";
import type { DasborActionState } from "@/lib/actions/shared";
import type { UserProfile } from "@/lib/domain";

const INITIAL_FORM_STATE: DasborActionState = { status: "idle" };

export function ProfilMitraClient({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
  const [isChecking, startCheck] = React.useTransition();

  const [formState, formAction, isSaving] = React.useActionState(
    simpanProfilMitraAction,
    INITIAL_FORM_STATE
  );
  const [lastFormState, setLastFormState] =
    React.useState<DasborActionState>(INITIAL_FORM_STATE);

  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  if (formState !== lastFormState && formState.status !== "idle") {
    setLastFormState(formState);
    setToast({
      open: true,
      variant: formState.status === "error" ? "error" : "success",
      title: formState.title ?? "",
      description: formState.message ?? "",
    });
  }

  const hasActiveAcceptedDeal = profile.kesepakatanAktifDiterima > 0;

  const handleModalConfirm = () => {
    if (hasActiveAcceptedDeal) {
      setDeleteModalOpen(false);
      router.push("/dasbor/mitra/kesepakatan");
      return;
    }

    startCheck(async () => {
      const res = await ajukanHapusAkunMitraAction(
        profile.kesepakatanAktifDiterima
      );
      setDeleteModalOpen(false);
      setToast({
        open: true,
        variant: res.status === "error" ? "error" : "success",
        title: res.title ?? "",
        description: res.message ?? "",
      });
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-[30px]">
          Profil Organisasi Mitra Serap
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Perbarui data usaha, wilayah operasi serapan, dan pengaturan keamanan
          transaksi akun Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          action={formAction}
          noValidate
          className="flex flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-card sm:p-8 lg:col-span-7"
        >
          <div className="flex items-center gap-4 border-b border-divider pb-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest font-display text-lg font-bold text-surface">
              {profile.inisial}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-ink">
                {profile.nama}
              </h2>
              <p className="text-xs text-ink-muted">{profile.email}</p>
              <div className="mt-1.5">
                <StatusBadge
                  tone={
                    profile.statusVerifikasi === "Terverifikasi"
                      ? "aman"
                      : "waspada"
                  }
                  size="sm"
                >
                  {profile.badgeVerifikasi}
                </StatusBadge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="mitra-nama" className="text-xs font-bold text-ink">
                Nama Usaha / Organisasi
              </label>
              <input
                id="mitra-nama"
                name="nama"
                type="text"
                defaultValue={profile.nama}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-semibold text-ink focus:outline-2 focus:outline-forest"
              />
              {formState.fieldErrors?.nama ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {formState.fieldErrors.nama}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mitra-org" className="text-xs font-bold text-ink">
                Kategori Usaha
              </label>
              <input
                id="mitra-org"
                name="organisasi"
                type="text"
                defaultValue={profile.organisasi}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-semibold text-ink focus:outline-2 focus:outline-forest"
              />
              {formState.fieldErrors?.organisasi ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {formState.fieldErrors.organisasi}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="mitra-wilayah"
                className="text-xs font-bold text-ink"
              >
                Wilayah Operasi Serapan
              </label>
              <input
                id="mitra-wilayah"
                name="wilayah"
                type="text"
                defaultValue={profile.wilayah}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-semibold text-ink focus:outline-2 focus:outline-forest"
              />
              {formState.fieldErrors?.wilayah ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {formState.fieldErrors.wilayah}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mitra-wa" className="text-xs font-bold text-ink">
                WhatsApp Pengadaan
              </label>
              <input
                id="mitra-wa"
                name="whatsapp"
                type="tel"
                defaultValue={profile.whatsapp}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-semibold text-ink tabular-nums focus:outline-2 focus:outline-forest"
              />
              {formState.fieldErrors?.whatsapp ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {formState.fieldErrors.whatsapp}
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-[16px] bg-surface-soft p-4">
            <p className="text-xs text-ink-muted">
              Kesepakatan Berstatus Diterima Saat Ini
            </p>
            <p className="mt-1 text-sm font-bold text-forest tabular-nums">
              {profile.kesepakatanAktifDiterima} kesepakatan aktif
            </p>
          </div>

          <div className="pt-1">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              loadingLabel="Menyimpan..."
            >
              Simpan Profil
            </Button>
          </div>
        </form>

        {/* Zona Keamanan Penghapusan Akun -> ConfirmationModal (Overlay 20) */}
        <aside className="flex flex-col justify-between gap-5 rounded-[24px] bg-surface p-6 shadow-card sm:p-7 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <StatusBadge tone="penuh" size="sm" className="w-fit">
              Keamanan Transaksi Akun
            </StatusBadge>
            <h2 className="font-display text-xl font-bold text-ink">
              Pengajuan Penghapusan Akun
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              Untuk melindungi stok petani, penghapusan akun mitra serap hanya
              diizinkan apabila seluruh kesepakatan berstatus{" "}
              <strong className="text-ink">Diterima</strong> telah selesai atau
              dibatalkan secara beralasan.
            </p>
            <div
              className={[
                "rounded-[14px] p-4 text-xs",
                hasActiveAcceptedDeal
                  ? "bg-penuh-bg text-penuh-text"
                  : "bg-aman-soft text-forest",
              ].join(" ")}
            >
              <p className="font-bold">
                Status saat ini: {profile.kesepakatanAktifDiterima} kesepakatan
                aktif berstatus Diterima.
              </p>
              <p className="mt-1 text-ink-muted">
                {hasActiveAcceptedDeal
                  ? "Selesaikan serah terima atau batalkan beralasan di menu Kesepakatan sebelum mengajukan penghapusan akun."
                  : "Tidak ada kesepakatan yang mengunci stok petani. Pengajuan penghapusan akun dapat diproses."}
              </p>
            </div>
          </div>

          <Button
            variant="destructive-outline"
            size="md"
            fullWidth
            onClick={() => setDeleteModalOpen(true)}
          >
            Ajukan Penghapusan Akun
          </Button>
        </aside>
      </div>

      {/* Overlay 20 · Modal Validasi Penghapusan Akun */}
      <ConfirmationModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleModalConfirm}
        isConfirming={isChecking}
        badgeLabel="Validasi Penghapusan Akun"
        badgeTone="penuh"
        title={
          hasActiveAcceptedDeal
            ? "Belum Bisa Menghapus Akun Mitra"
            : "Konfirmasi Penghapusan Akun Mitra"
        }
        summaryTone={hasActiveAcceptedDeal ? "danger" : "soft"}
        summaryItems={
          hasActiveAcceptedDeal
            ? [
                {
                  text: `Terdeteksi ${profile.kesepakatanAktifDiterima} kesepakatan aktif berstatus Diterima`,
                  tone: "danger",
                },
                {
                  text: "Buka halaman Kesepakatan untuk menandai serah terima selesai atau membatalkan beralasan.",
                  tone: "muted",
                },
              ]
            : undefined
        }
        description="Aturan keamanan transaksi: selesaikan serah terima atau batalkan kesepakatan beralasan terlebih dahulu agar stok petani tidak terkunci."
        cancelLabel="Tutup"
        confirmLabel={
          hasActiveAcceptedDeal
            ? "Cek Kesepakatan Aktif"
            : "Ajukan Penghapusan Akun"
        }
        confirmVariant={hasActiveAcceptedDeal ? "primary" : "destructive"}
        maxWidthClass="max-w-[560px]"
      />

      <Toast
        open={toast.open}
        variant={toast.variant}
        title={toast.title}
        description={toast.description}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
