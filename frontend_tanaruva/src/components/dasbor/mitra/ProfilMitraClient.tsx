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
import { ajukanHapusAkunMitraAction } from "@/lib/dasbor-actions";
import type { DemoProfile } from "@/lib/mock-data";

export function ProfilMitraClient({ profile }: { profile: DemoProfile }) {
  const router = useRouter();
  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
  const [isChecking, startCheck] = React.useTransition();
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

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
          Data usaha, wilayah operasi serapan, dan pengaturan keamanan transaksi
          akun.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-card sm:p-8 lg:col-span-7">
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
                <StatusBadge tone="aman" size="sm">
                  {profile.badgeVerifikasi}
                </StatusBadge>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-[16px] bg-surface-soft p-4">
              <dt className="text-xs text-ink-muted">Kategori Usaha</dt>
              <dd className="mt-1 text-sm font-bold text-ink">
                {profile.organisasi}
              </dd>
            </div>
            <div className="rounded-[16px] bg-surface-soft p-4">
              <dt className="text-xs text-ink-muted">Wilayah Operasi Serapan</dt>
              <dd className="mt-1 text-sm font-bold text-ink">
                {profile.wilayah}
              </dd>
            </div>
            <div className="rounded-[16px] bg-surface-soft p-4">
              <dt className="text-xs text-ink-muted">WhatsApp Pengadaan</dt>
              <dd className="mt-1 text-sm font-bold text-ink tabular-nums">
                {profile.whatsapp}
              </dd>
            </div>
            <div className="rounded-[16px] bg-surface-soft p-4">
              <dt className="text-xs text-ink-muted">Kesepakatan Berstatus Diterima</dt>
              <dd className="mt-1 text-sm font-bold text-forest tabular-nums">
                {profile.kesepakatanAktifDiterima} kesepakatan aktif
              </dd>
            </div>
          </dl>

          <div className="pt-1">
            <Button
              variant="primary"
              size="md"
              onClick={() =>
                setToast({
                  open: true,
                  variant: "success",
                  title: "Profil Usaha Disimpan",
                  description:
                    "Informasi pengadaan CV Pangan Sejahtera telah diperbarui.",
                })
              }
            >
              Simpan Profil
            </Button>
          </div>
        </section>

        {/* Zona Keamanan Penghapusan Akun -> Memicu ConfirmationModal (Overlay 20) */}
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
            <div className="rounded-[14px] bg-penuh-bg p-4 text-xs text-penuh-text">
              <p className="font-bold">
                Status saat ini: {profile.kesepakatanAktifDiterima} kesepakatan
                aktif berstatus Diterima.
              </p>
              <p className="mt-1 text-ink-muted">
                Kentang Grade A 2,5 ton bersama Pak Slamet (Pujon) menunggu
                serah terima hingga 2 Jan 2027.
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

      {/* Overlay 20 · Modal Validasi Penghapusan Akun (Blokir jika ada kesepakatan Diterima) */}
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
                  text: "Kentang Grade A 2,5 ton bersama Pak Slamet (Pujon) menunggu serah terima hingga 2 Jan 2027.",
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
