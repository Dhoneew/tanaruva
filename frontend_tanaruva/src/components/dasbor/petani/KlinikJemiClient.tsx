"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Camera, Send, Upload, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  EXPO,
  RiseTitle,
  SlidingPill,
} from "@/components/motion/TanaruvaMotion";
import {
  Button,
  IconPeriksaFotoDaun,
  StatusBadge,
  Toast,
  type ToastVariant,
} from "@/components/ui";
import {
  requestPresignedUploadUrl,
  uploadFileToPresignedUrl,
  validateImageFile,
} from "@/lib/upload";

interface ChatMessage {
  id: string;
  sender: "user" | "jemi";
  text: string;
  steps?: string[];
}

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: "m-1",
    sender: "user",
    text: "Jemi, daun kentang saya muncul bercak cokelat basah di tepi daun. Harus bagaimana?",
  },
  {
    id: "m-2",
    sender: "jemi",
    text: "Indikasi awal mengarah ke Busuk Daun (Phytophthora) karena kelembapan Pujon hari ini 82%.",
    steps: [
      "Pangkas daun bercak lalu kumpulkan di luar petak lahan.",
      "Perbaiki saluran drainase guludan sebelum hujan sore turun.",
      "Hubungi PPL atau kirim foto lewat Periksa Foto Daun jika meluas di atas 25%.",
    ],
  },
];

const KATALOG_HAMA = [
  {
    id: "busuk-daun",
    nama: "Busuk Daun Kentang (Phytophthora)",
    risiko: "Risiko Tinggi · Musim Hujan",
    tone: "penuh" as const,
    gejala: "Bercak cokelat kehitaman berair mulai dari tepi daun bawah.",
    gambar: "/images/pustaka-penyakit.jpg",
    pengendalian: [
      "Pangkas dan musnahkan daun terinfeksi di luar area bedengan.",
      "Pastikan parit pembuangan air lancar agar kelembapan tajuk turun.",
      "Gunakan fungisida nabati atau kontak anjuran PPL sebelum penyebaran di atas 20%.",
    ],
  },
  {
    id: "thrips-cabai",
    nama: "Hama Thrips & Kutu Daun Cabai",
    risiko: "Waspada · Pujon & Dau",
    tone: "waspada" as const,
    gejala: "Daun pucuk mengeriting ke atas dengan bekas garis perak di bawah daun.",
    gambar: "/images/pustaka-hama.jpg",
    pengendalian: [
      "Pasang perangkap likat kuning di sekeliling tepi bedengan.",
      "Semprot larutan ekstrak nimba pada bagian bawah daun di pagi hari.",
      "Rotasi dengan Kubis Dataran Tinggi pada musim tanam berikutnya.",
    ],
  },
  {
    id: "ulat-krop",
    nama: "Ulat Krop Kubis (Plutella)",
    risiko: "Terkendali · Pantau Rutin",
    tone: "aman" as const,
    gejala: "Lubang-lubang kecil transparan pada helai daun muda kubis.",
    gambar: "/images/komoditas-kubis-kentang.jpg",
    pengendalian: [
      "Periksa balik helai daun setiap 3 hari sejak umur 14 HST.",
      "Pungut kelompok telur secara mekanis sebelum menetas.",
      "Gunakan agen hayati Bacillus thuringiensis sesuai dosis anjuran.",
    ],
  },
] as const;

const QUICK_PROMPTS = [
  "Cek kuota Cabai Rawit Pujon bulan ini",
  "Saran komoditas aman pengganti cabai",
  "Jadwal pemupukan susulan kentang 35 HST",
] as const;

function buildJemiReply(prompt: string, replyId: string): ChatMessage {
  const lower = prompt.toLowerCase();
  if (lower.includes("kuota") || lower.includes("cabai")) {
    return {
      id: replyId,
      sender: "jemi",
      text: "Kuota Cabai Rawit Kec. Pujon saat ini 142,35 / 150 ha (94,9%). Menambah 0,35 ha akan masuk Zona Merah 95,1%.",
      steps: [
        "Pertimbangkan Kubis Dataran Tinggi (Zona Hijau 42%, permintaan mitra 42 ton).",
        "Atau Kentang Dataran Tinggi (Zona Hijau 58%, acuan Rp16.873/kg).",
      ],
    };
  }
  if (lower.includes("pupuk") || lower.includes("35 hst")) {
    return {
      id: replyId,
      sender: "jemi",
      text: "Untuk Kentang fase 35 HST (pembentukan umbi awal), fokuskan kalium dan pembumbunan guludan.",
      steps: [
        "Berikan susulan NPK berimbang + pupuk organik matang di alur sisi bedengan.",
        "Lakukan pembumbunan setinggi 10–15 cm agar calon umbi terlindung dari cahaya.",
      ],
    };
  }
  return {
    id: replyId,
    sender: "jemi",
    text: "Komoditas Zona Hijau terbaik untuk Pujon bulan Desember 2026 adalah Kubis Dataran Tinggi (Skor 91) dan Kentang Granola (Skor 86).",
    steps: [
      "Buka menu Perencana Tanam untuk mensimulasikan luas petak Anda.",
      "Jika melihat gejala bercak pada daun, gunakan tombol Periksa Foto Daun.",
    ],
  };
}

export function KlinikJemiClient({ initialTab = "klinik" }: { initialTab?: "klinik" | "jemi" }) {
  const [activeTab, setActiveTab] = React.useState<"klinik" | "jemi">(initialTab);
  const [expandedGuideId, setExpandedGuideId] = React.useState<string | null>(
    "busuk-daun"
  );
  const [uploadModalOpen, setUploadModalOpen] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<{
    fileName: string;
    previewUrl: string;
    objectKey: string;
    diagnosis: string;
    confidence: string;
    steps: string[];
  } | null>(null);

  const [messages, setMessages] = React.useState<ChatMessage[]>(INITIAL_CHAT);
  const [chatInput, setChatInput] = React.useState("");
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const msgSeqRef = React.useRef(2);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    const check = validateImageFile(file);
    if (!check.valid) {
      setUploadError(check.error ?? "Berkas gambar tidak memenuhi syarat.");
      return;
    }

    setIsUploading(true);
    try {
      const presigned = await requestPresignedUploadUrl({
        fileName: file.name,
        mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
        sizeBytes: file.size,
        category: "foto_daun",
      });

      const uploaded = await uploadFileToPresignedUrl(file, presigned);

      setAnalysisResult({
        fileName: file.name,
        previewUrl: uploaded.previewUrl,
        objectKey: uploaded.objectKey,
        diagnosis: "Indikasi Awal Busuk Daun (Phytophthora infestans)",
        confidence: "Kecocokan visual 84% · Kelembapan Pujon 82%",
        steps: [
          "Pangkas helai daun berbercak cokelat basah lalu keluarkan dari lahan.",
          "Perbaiki drainase parit bedengan agar air hujan tidak menggenang.",
          "Eskalasikan ke PPL Kec. Pujon bila serangan meluas di atas 25% petak.",
        ],
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal mengunggah foto daun."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendChat = (textToSend?: string) => {
    const clean = (textToSend ?? chatInput).trim();
    if (!clean) return;
    msgSeqRef.current += 1;
    const userId = `u-${msgSeqRef.current}`;
    msgSeqRef.current += 1;
    const jemiId = `j-${msgSeqRef.current}`;
    const userMsg: ChatMessage = {
      id: userId,
      sender: "user",
      text: clean,
    };
    const jemiReply = buildJemiReply(clean, jemiId);
    setMessages((prev) => [...prev, userMsg, jemiReply]);
    setChatInput("");
  };

  const handleEscalatePpl = () => {
    setUploadModalOpen(false);
    setToast({
      open: true,
      variant: "success",
      title: "Laporan Foto Daun Dikirim ke PPL Pujon",
      description:
        "Petugas Pemantau DTPHP telah menerima foto daun dan lokasi petak Anda untuk tindak lanjut lapangan.",
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Mobile-friendly dengan tombol kembali 44px saat membuka Chat Jemi */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          {activeTab === "jemi" ? (
            <button
              type="button"
              onClick={() => setActiveTab("klinik")}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-bold text-ink shadow-card-sm cursor-pointer md:hidden"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Tanya Jemi
            </button>
          ) : null}

          <div className={activeTab === "jemi" ? "hidden md:block" : "block"}>
            <RiseTitle
              text="Klinik Tanaman & Asisten Jemi"
              as="h1"
              className="font-display text-2xl font-bold text-ink sm:text-[30px]"
            />
            <p className="mt-1 text-sm text-ink-muted">
              Periksa gejala daun, baca langkah pengendalian hama, atau tanya
              Jemi seputar kuota dan budidaya.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-full bg-surface p-1 shadow-card-sm">
            <button
              type="button"
              onClick={() => setActiveTab("klinik")}
              className={[
                "relative inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer",
                activeTab === "klinik"
                  ? "text-surface"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {activeTab === "klinik" ? (
                <SlidingPill layoutId="klinik-jemi-tab-pill" />
              ) : null}
              <span className="relative z-10">Klinik &amp; Hama</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("jemi")}
              className={[
                "relative inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer",
                activeTab === "jemi"
                  ? "text-surface"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              {activeTab === "jemi" ? (
                <SlidingPill layoutId="klinik-jemi-tab-pill" />
              ) : null}
              <span className="relative z-10">Obrolan Jemi</span>
            </button>
          </div>

          {/* 1 CTA Primer Solid #11120D */}
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setUploadError(null);
              setUploadModalOpen(true);
            }}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            Periksa Foto Daun
          </Button>
        </div>
      </div>

      {/* Konten Split: Kiri Katalog Hama (atau full di tab klinik), Kanan Panel Chat Jemi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Katalog Hama & Penyakit */}
        <section
          className={[
            "flex flex-col gap-4 lg:col-span-7",
            activeTab === "jemi" ? "hidden lg:flex" : "flex",
          ].join(" ")}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-ink">
              Katalog Gejala &amp; Pengendalian Utama
            </h2>
            <Link
              href="/pustaka-tani"
              className="text-xs font-bold text-forest hover:underline"
            >
              Buka Pustaka Tani
            </Link>
          </div>

          {KATALOG_HAMA.map((item) => {
            const expanded = expandedGuideId === item.id;
            return (
              <article
                key={item.id}
                className="flex flex-col gap-4 rounded-[20px] bg-surface p-5 shadow-card-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-[14px] bg-surface-soft sm:w-36">
                    <Image
                      src={item.gambar}
                      alt={item.nama}
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col items-start gap-2">
                    <StatusBadge tone={item.tone} size="sm">
                      {item.risiko}
                    </StatusBadge>
                    <h3 className="font-display text-lg font-bold text-ink">
                      {item.nama}
                    </h3>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {item.gejala}
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setExpandedGuideId(expanded ? null : item.id)
                      }
                    >
                      {expanded ? "Tutup Pengendalian" : "Lihat Pengendalian"}
                    </Button>
                  </div>
                </div>

                {expanded ? (
                  <ol className="flex list-decimal flex-col gap-1.5 rounded-[14px] bg-surface-soft py-3.5 pr-4 pl-8 text-xs leading-relaxed text-ink">
                    {item.pengendalian.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                ) : null}
              </article>
            );
          })}
        </section>

        {/* Panel Chat Jemi Interaktif */}
        <section
          aria-label="Panel Obrolan Jemi"
          className={[
            "flex flex-col overflow-hidden rounded-[24px] bg-surface shadow-card lg:col-span-5",
            activeTab === "klinik" ? "hidden lg:flex" : "flex",
          ].join(" ")}
        >
          {/* Header Jemi Hijau Tua (#1E4D16) */}
          <div className="flex items-center justify-between gap-3 bg-forest px-5 py-4 text-ink-on-dark">
            <div className="flex items-center gap-3">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-forest-deep">
                <Image
                  src="/images/jemi-avatar.jpg"
                  alt="Maskot Jemi asisten virtual Tanaruva"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-display text-base font-bold text-ink-on-dark">
                  Tanya Jemi
                </p>
                <p className="text-xs text-ink-on-dark-muted">
                  Asisten Teks · Kec. Pujon
                </p>
              </div>
            </div>
            <StatusBadge tone="lime" size="sm">
              Pujon
            </StatusBadge>
          </div>

          {/* Disclaimer Jemi */}
          <div className="bg-aman-soft px-5 py-2.5 text-xs font-medium text-forest">
            Asisten data wilayah Tanaruva, bukan penyuluh resmi atau penjamin
            harga.
          </div>

          {/* Riwayat Pesan */}
          <div className="flex max-h-[380px] flex-col gap-3 overflow-y-auto p-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={[
                  "max-w-[90%] rounded-[18px] p-4 text-xs leading-relaxed sm:text-[13px]",
                  msg.sender === "user"
                    ? "self-end bg-ink text-surface"
                    : "self-start bg-surface-soft text-ink",
                ].join(" ")}
              >
                <p>{msg.text}</p>
                {msg.steps && msg.steps.length > 0 ? (
                  <ol className="mt-2 flex list-decimal flex-col gap-1 pl-4">
                    {msg.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                ) : null}
              </div>
            ))}
          </div>

          {/* Pintasan Pertanyaan Cepat */}
          <div className="flex flex-wrap gap-1.5 border-t border-divider px-5 pt-3">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSendChat(q)}
                className="rounded-full bg-surface-sage px-3 py-1.5 text-[11px] font-semibold text-forest transition-colors hover:bg-sage cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Chat Teks */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="flex items-center gap-2 p-4"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Tulis pertanyaan seputar kuota atau tanaman..."
              aria-label="Tulis pertanyaan untuk Jemi"
              className="min-h-11 flex-1 rounded-full bg-surface-soft px-4 text-sm text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
            />
            <Button type="submit" variant="primary" size="md">
              <Send className="h-4 w-4" aria-hidden="true" />
              Kirim
            </Button>
          </form>
        </section>
      </div>

      {/* Modal Unggah Foto Daun (Validasi MIME jpeg/png/webp & Maks 5 MB + Presigned URL) */}
      <AnimatePresence>
        {uploadModalOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
            onClick={() => setUploadModalOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Periksa Foto Daun"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.26, ease: EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-[580px] flex-col gap-4 overflow-y-auto rounded-[24px] bg-surface p-7 shadow-modal"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <IconPeriksaFotoDaun size={40} />
                  <div>
                    <h2 className="font-display text-xl font-bold text-ink">
                      Periksa Foto Daun
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Format JPG, PNG, atau WebP maksimal 5 MB (Presigned URL).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Tutup modal foto daun"
                  onClick={() => setUploadModalOpen(false)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-ink text-ink hover:bg-surface-soft cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />

              <div className="flex flex-col items-center gap-3 rounded-[18px] bg-surface-soft p-6 text-center">
                <Upload className="h-7 w-7 text-forest" aria-hidden="true" />
                <p className="text-sm font-bold text-ink">
                  Unggah foto daun yang terlihat jelas di cahaya alami
                </p>
                <p className="text-xs text-ink-muted">
                  Tipe diizinkan: image/jpeg, image/png, image/webp · Batas maks
                  5 MB
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    isLoading={isUploading}
                    loadingLabel="Mengunggah foto..."
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Pilih Foto dari Perangkat
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() =>
                      setAnalysisResult({
                        fileName: "sampel-daun-kentang-pujon.jpg",
                        previewUrl: "/images/pustaka-penyakit.jpg",
                        objectKey: "tanaruva/foto_daun/sampel-pujon.jpg",
                        diagnosis:
                          "Indikasi Awal Busuk Daun (Phytophthora infestans)",
                        confidence: "Kecocokan visual 84% · Kelembapan Pujon 82%",
                        steps: [
                          "Pangkas helai daun berbercak cokelat basah lalu keluarkan dari lahan.",
                          "Perbaiki drainase parit bedengan agar air hujan tidak menggenang.",
                          "Eskalasikan ke PPL Kec. Pujon bila serangan meluas di atas 25% petak.",
                        ],
                      })
                    }
                  >
                    Gunakan Foto Contoh
                  </Button>
                </div>
              </div>

              {uploadError ? (
                <div
                  role="alert"
                  className="rounded-[14px] bg-penuh-bg px-4 py-3 text-xs font-semibold text-penuh-text"
                >
                  {uploadError}
                </div>
              ) : null}

              {analysisResult ? (
                <div className="flex flex-col gap-3 rounded-[18px] bg-aman-soft p-5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[12px] bg-surface">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={analysisResult.previewUrl}
                        alt={analysisResult.fileName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <StatusBadge tone="waspada" size="sm">
                        Hasil Analisis Awal
                      </StatusBadge>
                      <p className="mt-1 text-sm font-bold text-ink">
                        {analysisResult.diagnosis}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {analysisResult.confidence}
                      </p>
                    </div>
                  </div>

                  <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-xs leading-relaxed text-ink">
                    {analysisResult.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>

                  <div className="mt-1 flex flex-wrap justify-end gap-2.5">
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => setUploadModalOpen(false)}
                    >
                      Tutup
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleEscalatePpl}
                    >
                      Kirim ke PPL Kec. Pujon
                    </Button>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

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
