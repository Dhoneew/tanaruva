import { Suspense } from "react";
import type { Metadata } from "next";
import { KelolaKodeInstansiCard } from "@/components/dasbor/pemantau/KelolaKodeInstansiCard";
import {
  VerifikasiLapanganClient,
  type LaporanVerifikasi,
} from "@/components/dasbor/pemantau/VerifikasiLapanganClient";
import { DashboardSkeleton } from "@/components/ui";
import { requireRole } from "@/lib/dal";
import {
  fetchAntreanVerifikasiLive,
  fetchKodeInstansiLive,
} from "@/lib/dasbor-api";
import { formatAngkaId } from "@/lib/domain";

export const metadata: Metadata = {
  title: "Verifikasi Lapangan — Pemantau",
};

async function VerifikasiGuard() {
  const session = await requireRole(["pemantau"]);
  const canManageKode = Boolean(session.profile.canManageKodeInstansi);

  const [live, kodeItems] = await Promise.all([
    fetchAntreanVerifikasiLive(session.accessToken),
    canManageKode
      ? fetchKodeInstansiLive(session.accessToken)
      : Promise.resolve([]),
  ]);

  const queue: LaporanVerifikasi[] = [];
  if (live) {
    // 1. Laporan Hama & Foto Daun (Prioritas Tinggi)
    for (const hama of (live.laporanHama ?? []).filter(
      (item) => item.statusVerifikasi === "menunggu"
    )) {
      queue.push({
        id: hama.id,
        tipe: "laporan-hama",
        jenis: "Laporan Hama",
        pengirim: `${hama.petaniNama} · Klinik Tanaman`,
        kecamatan: hama.kecamatan,
        ringkasan: `${hama.komoditas}: ${hama.diagnosis}`,
        dampakKuota:
          hama.tingkatKeyakinan ||
          hama.catatanPetani ||
          "Eskalasi foto daun petani menunggu arahan PPL",
        prioritas: "Tinggi",
        waktu: "Eskalasi Klinik",
        fotoUrl: hama.fotoUrl,
      });
    }

    // 2. Rencana Tanam Menunggu PPL
    for (const rt of live.rencanaTanam.filter(
      (item) => item.statusVerifikasi === "menunggu"
    )) {
      queue.push({
        id: rt.id,
        tipe: "rencana-tanam",
        jenis: "Rencana Tanam",
        pengirim: `${rt.petaniNama} · ${rt.namaPetak}`,
        kecamatan: rt.kecamatan,
        ringkasan: `Rencana tanam ${rt.komoditas} ${formatAngkaId(rt.luasTanamHa)} ha di ${rt.namaPetak}`,
        dampakKuota: `Penambahan ${formatAngkaId(rt.luasTanamHa)} ha menunggu verifikasi PPL`,
        prioritas: rt.luasTanamHa >= 0.5 ? "Tinggi" : "Normal",
        waktu: "Menunggu PPL",
      });
    }

    // 3. Laporan Petak Lahan Baru
    for (const lh of live.lahan.filter(
      (item) => item.statusVerifikasi === "menunggu"
    )) {
      queue.push({
        id: lh.id,
        tipe: "lahan",
        jenis: "Laporan Lahan",
        pengirim: `${lh.petaniNama} · ${lh.desaBlok}`,
        kecamatan: lh.kecamatan,
        ringkasan: `Pendaftaran petak ${lh.namaPetak} (${formatAngkaId(lh.luasHa)} ha · ${lh.komoditasAktif})`,
        dampakKuota: `Verifikasi koordinat & luas sah ${formatAngkaId(lh.luasHa)} ha`,
        prioritas: "Normal",
        waktu: "Menunggu PPL",
      });
    }

    // 4. Verifikasi Akun Mitra Serap Baru
    for (const mitra of (live.mitra ?? []).filter(
      (item) => item.statusVerifikasi === "menunggu"
    )) {
      queue.push({
        id: mitra.id,
        tipe: "mitra",
        jenis: "Akun Mitra Serap",
        pengirim: `${mitra.namaLengkap} · ${mitra.organisasi}`,
        kecamatan: mitra.wilayah || "Kabupaten Malang",
        ringkasan: `Pengajuan verifikasi Mitra Serap: ${mitra.namaLengkap}`,
        dampakKuota: `WhatsApp ${mitra.whatsapp} · ${mitra.email}`,
        prioritas: "Normal",
        waktu: "Akun Baru",
      });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <VerifikasiLapanganClient initialQueue={queue} />
      {canManageKode ? (
        <KelolaKodeInstansiCard initialItems={kodeItems} />
      ) : null}
    </div>
  );
}

export default function VerifikasiLapanganPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <VerifikasiGuard />
    </Suspense>
  );
}
