import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import { TanaruvaMotionProvider } from "@/components/motion/TanaruvaMotion";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tanaruva.id";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Tanaruva — Tanam Tepat, Panen Terarah, Pangan Terjaga",
    template: "%s · Tanaruva",
  },
  description:
    "Ekosistem pertanian digital Kabupaten Malang yang menghubungkan Petani, Mitra Serap, dan Pemantau DTPHP untuk menyelaraskan kuota tanam, serapan panen, dan ketahanan pangan di 33 kecamatan.",
  applicationName: "Tanaruva",
  keywords: [
    "Tanaruva",
    "pertanian digital Kabupaten Malang",
    "kuota tanam",
    "neraca pangan Malang",
    "mitra serap pertanian",
    "Pustaka Tani",
  ],
  authors: [{ name: "Tim Tanaruva" }],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Tanaruva",
    title: "Tanaruva — Tanam Tepat, Panen Terarah, Pangan Terjaga",
    description:
      "Selaraskan rencana tanam, serapan hasil panen, dan neraca pangan 33 kecamatan Kabupaten Malang.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#1E4D16",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-ink font-sans flex flex-col selection:bg-sage selection:text-forest">
        <TanaruvaMotionProvider>{children}</TanaruvaMotionProvider>
      </body>
    </html>
  );
}
