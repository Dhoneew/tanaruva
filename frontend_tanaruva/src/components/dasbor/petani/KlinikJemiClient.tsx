"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Camera, Send, Trash2, Upload, X } from "lucide-react";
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
  TanaruvaSelect,
  Toast,
  type ToastVariant,
} from "@/components/ui";
import {
  analisisFotoDaunAction,
  eskalasiLaporanHamaAction,
  tanyaJemiAction,
} from "@/lib/actions/jemi-actions";
import {
  confirmUploadedFile,
  deleteUploadedFile,
  requestPresignedUploadUrl,
  uploadFileToPresignedUrl,
  validateImageFile,
  type UploadStorageMode,
} from "@/lib/upload";

export interface ChatMessage {
  id: string;
  sender: "user" | "jemi";
  text: string;
  steps?: string[];
}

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
    risiko: "Waspada · Dataran Menengah–Tinggi",
    tone: "waspada" as const,
    gejala:
      "Daun pucuk mengeriting ke atas dengan bekas garis perak di bawah daun.",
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
  "Cek kuota Cabai Rawit di kecamatan saya",
  "Komoditas aman apa yang paling dicari mitra?",
  "Daun tanaman saya muncul bercak cokelat basah",
] as const;

const KOMODITAS_KLINIK = [
  "Kentang Dataran Tinggi",
  "Cabai Rawit",
  "Kubis Dataran Tinggi",
  "Bawang Merah",
  "Tomat Rotasi",
  "Padi Sawah",
] as const;

export function KlinikJemiClient({
  initialTab = "klinik",
  initialMessages = [],
  wilayahLabel = "Kabupaten Malang",
}: {
  initialTab?: "klinik" | "jemi";
  initialMessages?: ChatMessage[];
  wilayahLabel?: string;
}) {
  const [activeTab, setActiveTab] = React.useState<"klinik" | "jemi">(
    initialTab
  );
  const [expandedGuideId, setExpandedGuideId] = React.useState<string | null>(
    "busuk-daun"
  );
  const [uploadModalOpen, setUploadModalOpen] = React.useState(false);
  const [uploadKomoditas, setUploadKomoditas] = React.useState<string>(
    KOMODITAS_KLINIK[0]
  );
  const [uploadCatatan, setUploadCatatan] = React.useState("");
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [isDeletingUpload, setIsDeletingUpload] = React.useState(false);
  const [isEscalating, startEscalate] = React.useTransition();
  const [analysisResult, setAnalysisResult] = React.useState<{
    fileId: string;
    fileName: string;
    previewUrl: string;
    publicUrl: string;
    objectKey: string;
    komoditas: string;
    storageMode: UploadStorageMode;
    isBlobPreview: boolean;
    diagnosis: string;
    confidence: string;
    sumberAnalisis?: "gemini-vision" | "agronomi-wilayah";
    steps: string[];
  } | null>(null);

  const [messages, setMessages] = React.useState<ChatMessage[]>(() =>
    initialMessages.length > 0
      ? initialMessages
      : [
          {
            id: "welcome-jemi",
            sender: "jemi",
            text: `Halo! Saya Jemi, asisten pertanian Tanaruva untuk wilayah ${wilayahLabel}. Tanyakan kuota komoditas, permintaan mitra, atau gejala tanaman Anda — seluruh riwayat obrolan tersimpan aman di akun Anda.`,
          },
        ]
  );
  const [chatInput, setChatInput] = React.useState("");
  const [isJemiThinking, startJemiTransition] = React.useTransition();
  const [toast, setToast] = React.useState<{
    open: boolean;
    variant: ToastVariant;
    title: string;
    description: string;
  }>({ open: false, variant: "success", title: "", description: "" });

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const uploadAbortRef = React.useRef<AbortController | null>(null);
  const activeBlobUrlRef = React.useRef<string | null>(null);
  const msgSeqRef = React.useRef(initialMessages.length + 2);

  React.useEffect(() => {
    return () => {
      uploadAbortRef.current?.abort();
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      }
    };
  }, []);

  const replaceBlobUrl = React.useCallback((nextBlobUrl: string | null) => {
    if (activeBlobUrlRef.current && activeBlobUrlRef.current !== nextBlobUrl) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
    }
    activeBlobUrlRef.current = nextBlobUrl;
  }, []);

  const handleCancelUpload = () => {
    uploadAbortRef.current?.abort();
    uploadAbortRef.current = null;
    setIsUploading(false);
    setUploadProgress(0);
    setUploadError("Proses unggah foto dibatalkan.");
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);
    const check = validateImageFile(file);
    if (!check.valid) {
      setUploadError(check.error ?? "Berkas gambar tidak memenuhi syarat.");
      return;
    }

    const abortController = new AbortController();
    uploadAbortRef.current = abortController;
    setIsUploading(true);
    setUploadProgress(5);

    try {
      const presigned = await requestPresignedUploadUrl({
        fileName: file.name,
        mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
        sizeBytes: file.size,
        category: "foto_daun",
      });

      const uploaded = await uploadFileToPresignedUrl(file, presigned, {
        onProgress: (pct) => setUploadProgress(pct),
        signal: abortController.signal,
      });

      const confirmed = await confirmUploadedFile(uploaded.fileId);
      const finalPreviewUrl =
        uploaded.mode === "s3_presigned"
          ? confirmed.publicPreviewUrl
          : uploaded.previewUrl;

      replaceBlobUrl(uploaded.isBlobPreview ? finalPreviewUrl : null);

      const analisis = await analisisFotoDaunAction({
        uploadedFileId: confirmed.fileId,
        fotoUrl: confirmed.publicPreviewUrl,
        mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
        komoditas: uploadKomoditas,
        catatanPetani: uploadCatatan.trim() || undefined,
      });

      setAnalysisResult({
        fileId: confirmed.fileId,
        fileName: file.name,
        previewUrl: finalPreviewUrl,
        publicUrl: confirmed.publicPreviewUrl,
        objectKey: confirmed.objectKey,
        komoditas: uploadKomoditas,
        storageMode: uploaded.mode,
        isBlobPreview: uploaded.isBlobPreview,
        diagnosis: analisis.ok
          ? analisis.diagnosis
          : "Analisis awal selesai — sarankan peninjauan PPL lapangan",
        confidence: analisis.ok
          ? analisis.tingkatKeyakinan
          : `Komoditas ${uploadKomoditas} · ${wilayahLabel}`,
        sumberAnalisis: analisis.sumberAnalisis,
        steps:
          analisis.ok && analisis.langkahDisarankan.length > 0
            ? analisis.langkahDisarankan
            : [
                "Pisahkan daun dengan gejala berat agar tidak menular ke tanaman sehat.",
                "Kirim foto daun ini ke PPL kecamatan untuk pengecekan lapangan.",
              ],
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setUploadError("Proses unggah foto dibatalkan.");
      } else {
        setUploadError(
          err instanceof Error ? err.message : "Gagal mengunggah foto daun."
        );
      }
    } finally {
      uploadAbortRef.current = null;
      setIsUploading(false);
    }
  };

  const handleDeleteUploadedPhoto = async () => {
    if (!analysisResult) return;
    setIsDeletingUpload(true);
    setUploadError(null);
    try {
      await deleteUploadedFile(analysisResult.fileId);
      replaceBlobUrl(null);
      setAnalysisResult(null);
      setUploadProgress(0);
      setToast({
        open: true,
        variant: "success",
        title: "Foto Daun Dihapus",
        description:
          "Berkas foto dan catatan penyimpanannya berhasil dihapus bersih tanpa file yatim.",
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal menghapus foto daun."
      );
    } finally {
      setIsDeletingUpload(false);
    }
  };

  const handleEscalatePpl = () => {
    if (!analysisResult) return;
    const current = analysisResult;
    startEscalate(async () => {
      const res = await eskalasiLaporanHamaAction({
        uploadedFileId: current.fileId,
        fotoUrl: current.publicUrl,
        komoditas: current.komoditas,
        diagnosis: current.diagnosis,
        tingkatKeyakinan: current.confidence,
        rekomendasi: current.steps,
        catatanPetani: uploadCatatan.trim() || undefined,
      });

      if (res.status === "error") {
        setUploadError(res.message ?? "Gagal mengirim laporan ke PPL.");
        return;
      }

      setUploadModalOpen(false);
      setUploadCatatan("");
      setToast({
        open: true,
        variant: "success",
        title: res.title ?? "Laporan Foto Daun Masuk Antrean PPL",
        description:
          res.message ??
          "Petugas Pemantau DTPHP kini dapat meninjau foto daun Anda di Verifikasi Lapangan.",
      });
    });
  };

  const handleSendChat = (textToSend?: string) => {
    const clean = (textToSend ?? chatInput).trim();
    if (!clean || isJemiThinking) return;
    msgSeqRef.current += 1;
    const userId = `u-${msgSeqRef.current}`;
    msgSeqRef.current += 1;
    const jemiId = `j-${msgSeqRef.current}`;
    const userMsg: ChatMessage = {
      id: userId,
      sender: "user",
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput("");

    startJemiTransition(async () => {
      const liveRes = await tanyaJemiAction(clean);
      const jemiReply: ChatMessage = liveRes.ok
        ? {
            id: jemiId,
            sender: "jemi",
            text: liveRes.text,
            steps: liveRes.steps,
          }
        : {
            id: jemiId,
            sender: "jemi",
            text:
              liveRes.text ||
              "Asisten Jemi sedang tidak dapat menjangkau server. Coba kirim pertanyaan kembali beberapa saat lagi.",
          };
      setMessages((prev) => [...prev, jemiReply]);
    });
  };

  return (
    <div className="flex flex-col gap-6">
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
              Unggah foto daun ke Cloud Storage, dapatkan analisis gejala, atau
              tanya Jemi berbasis data wilayah aktual.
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

      {/* Konten Split: Kiri Katalog Hama, Kanan Panel Chat Jemi Persisten */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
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

        {/* Panel Chat Jemi Persisten */}
        <section
          aria-label="Panel Obrolan Jemi"
          className={[
            "flex flex-col overflow-hidden rounded-[24px] bg-surface shadow-card lg:col-span-5",
            activeTab === "klinik" ? "hidden lg:flex" : "flex",
          ].join(" ")}
        >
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
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-ink-on-dark">
                  Tanya Jemi
                </p>
                <p className="truncate text-xs text-ink-on-dark-muted">
                  Asisten Data Wilayah · {wilayahLabel}
                </p>
              </div>
            </div>
            <StatusBadge tone="lime" size="sm">
              Live
            </StatusBadge>
          </div>

          <div className="bg-aman-soft px-5 py-2.5 text-xs font-medium text-forest">
            Riwayat obrolan tersimpan aman. Jawaban dibantu AI berdasar data
            wilayah aktual, bukan pengganti penyuluh resmi PPL.
          </div>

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

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="flex items-center gap-2 p-4"
          >
            <input
              type="text"
              maxLength={400}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Tulis pertanyaan seputar kuota atau tanaman..."
              aria-label="Tulis pertanyaan untuk Jemi"
              className="min-h-11 flex-1 rounded-full bg-surface-soft px-4 text-sm text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isJemiThinking}
              loadingLabel="Mencari..."
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Kirim
            </Button>
          </form>
        </section>
      </div>

      {/* Modal Unggah Foto Daun Live (Supabase Storage + Analisis Server + Eskalasi PPL) */}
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
                      Format JPG, PNG, atau WebP maksimal 5 MB — diunggah
                      langsung ke Supabase Storage.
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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="klinik-komoditas"
                    className="text-xs font-bold text-ink"
                  >
                    Komoditas Tanaman
                  </label>
                  <TanaruvaSelect
                    id="klinik-komoditas"
                    name="klinikKomoditas"
                    ariaLabel="Komoditas Tanaman"
                    value={uploadKomoditas}
                    onChange={setUploadKomoditas}
                    options={KOMODITAS_KLINIK.map((k) => ({
                      value: k,
                      label: k,
                    }))}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="klinik-catatan"
                    className="text-xs font-bold text-ink"
                  >
                    Gejala Singkat (opsional)
                  </label>
                  <input
                    id="klinik-catatan"
                    type="text"
                    maxLength={300}
                    value={uploadCatatan}
                    onChange={(e) => setUploadCatatan(e.target.value)}
                    placeholder="Contoh: bercak cokelat di tepi daun"
                    className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm text-ink placeholder:text-ink-muted focus:outline-2 focus:outline-forest"
                  />
                </div>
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
                    loadingLabel="Mengunggah & menganalisis..."
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Pilih Foto dari Perangkat
                  </Button>
                </div>

                {isUploading ? (
                  <div className="mt-2 flex w-full max-w-[380px] flex-col gap-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-forest">
                      <span>Mengunggah langsung ke Supabase Storage...</span>
                      <span className="tabular-nums">{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-sage">
                      <div
                        className="h-full rounded-full bg-forest transition-[width] duration-150"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleCancelUpload}
                      className="self-center text-xs font-semibold text-penuh-text underline hover:opacity-80 cursor-pointer"
                    >
                      Batalkan Unggahan
                    </button>
                  </div>
                ) : null}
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
                      <Image
                        src={analysisResult.previewUrl}
                        alt={analysisResult.fileName}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge tone="waspada" size="sm">
                          {analysisResult.sumberAnalisis === "gemini-vision"
                            ? "Gemini Vision"
                            : "Analisis Agronomi"}
                        </StatusBadge>
                        {analysisResult.storageMode === "s3_presigned" ? (
                          <StatusBadge tone="aman" size="sm">
                            Supabase Storage
                          </StatusBadge>
                        ) : (
                          <StatusBadge tone="netral" size="sm">
                            Simulasi Lokal
                          </StatusBadge>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-bold text-ink">
                        {analysisResult.diagnosis}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {analysisResult.confidence.length <= 24 &&
                        !/keyakinan|analisis/i.test(analysisResult.confidence)
                          ? `Tingkat keyakinan: ${analysisResult.confidence}`
                          : analysisResult.confidence}
                      </p>
                    </div>
                  </div>

                  <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-xs leading-relaxed text-ink">
                    {analysisResult.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>

                  <p className="rounded-[12px] bg-surface/80 px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-muted">
                    <strong className="text-ink">Catatan keamanan:</strong>{" "}
                    Hasil ini adalah indikasi awal berbantuan AI &amp; cuaca
                    wilayah, bukan pengganti pemeriksaan fisik PPL. Jangan
                    mencampur pestisida kimia tanpa anjuran label resmi atau
                    pendampingan PPL kecamatan.
                  </p>

                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      isLoading={isDeletingUpload}
                      loadingLabel="Menghapus..."
                      onClick={handleDeleteUploadedPhoto}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Hapus Foto
                    </Button>
                    <div className="flex flex-wrap justify-end gap-2.5">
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
                        isLoading={isEscalating}
                        loadingLabel="Mengirim..."
                        onClick={handleEscalatePpl}
                      >
                        Kirim ke Antrean PPL
                      </Button>
                    </div>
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
