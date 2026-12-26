import type { Metadata } from "next";
import { PustakaCatalog } from "@/components/public/PustakaCatalog";

export const metadata: Metadata = {
  title: "Pustaka Tani Kabupaten Malang — Panduan Budidaya & Pascapanen",
  description:
    "Kumpulan panduan budidaya, pemilihan bibit, pemupukan, penanganan hama, dan sortasi pascapanen tervalidasi untuk petani Kabupaten Malang.",
  alternates: {
    canonical: "/pustaka-tani",
  },
};

export default function PustakaTaniPage() {
  return (
    <main className="flex flex-1 flex-col bg-canvas">
      <PustakaCatalog />
    </main>
  );
}
