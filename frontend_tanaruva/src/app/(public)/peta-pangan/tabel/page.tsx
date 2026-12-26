import type { Metadata } from "next";
import { TabelWilayahMalang } from "@/components/public/TabelWilayahMalang";

export const metadata: Metadata = {
  title: "Mode Tabel Wilayah — Daftar Kuota 33 Kecamatan",
  description:
    "Mode tabel hemat kuota untuk melihat status zona, verifikasi lahan, dan kapasitas kuota aman di seluruh 33 kecamatan Kabupaten Malang.",
  alternates: {
    canonical: "/peta-pangan/tabel",
  },
};

export default function PetaPanganTabelPage() {
  return (
    <main className="flex flex-1 flex-col bg-canvas">
      <TabelWilayahMalang />
    </main>
  );
}
