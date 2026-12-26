"use client";

import * as React from "react";
import Link from "next/link";
import {
  AnimatedBar,
  CountUp,
  Land,
  RiseTitle,
  SlidingPill,
} from "@/components/motion/TanaruvaMotion";
import {
  Button,
  IconPerencanaTanam,
  StatusBadge,
  TanaruvaSelect,
  Toast,
  buttonVariants,
} from "@/components/ui";
import {
  simpanRencanaTanamAction,
  type DasborActionState,
} from "@/lib/dasbor-actions";
import {
  formatAngkaId,
  hitungSimulasiKuota,
  KUOTA_TERKALIBRASI_MALANG,
} from "@/lib/mock-data";

const INITIAL_STATE: DasborActionState = { status: "idle" };

const SIMULASI_OPTIONS = [
  {
    id: "pujon-cabai-rawit" as const,
    shortLabel: "Cabai Rawit (Zona Merah)",
    kecamatan: "Pujon",
    panenHari: 90,
    acuanHarga: "Rp38.500/kg",
    catatan:
      "Menambah 0,35 ha mendorong rasio dari 94,9% (142,35 / 150 ha) ke 95,1% (142,70 / 150 ha — Zona Merah).",
  },
  {
    id: "pujon-kubis" as const,
    shortLabel: "Kubis Dataran Tinggi (Zona Hijau)",
    kecamatan: "Pujon",
    panenHari: 75,
    acuanHarga: "Rp13.094/kg",
    catatan:
      "Kuota longgar (42,0% -> 42,2%) dengan permintaan mitra aktif 42 ton bulan ini.",
  },
  {
    id: "pujon-bawang-merah" as const,
    shortLabel: "Bawang Merah (Zona Kuning)",
    kecamatan: "Pujon",
    panenHari: 65,
    acuanHarga: "Rp26.400/kg",
    catatan:
      "Status Waspada (84,0% -> 84,1%). Masih bisa ditanam namun pantau jadwal panen sekitar.",
  },
] as const;

type KomoditasId = (typeof SIMULASI_OPTIONS)[number]["id"];

export function PerencanaTanamClient() {
  const [komoditasId, setKomoditasId] =
    React.useState<KomoditasId>("pujon-cabai-rawit");
  const [lahanNama, setLahanNama] = React.useState(
    "Lereng Timur Ngroto (0,60 ha)"
  );
  const [luasInput, setLuasInput] = React.useState("0.35");
  const [tanggalPanen, setTanggalPanen] = React.useState("2027-03-15");
  const [toastDismissedKey, setToastDismissedKey] = React.useState<string>("");

  const [state, formAction, isPending] = React.useActionState(
    simpanRencanaTanamAction,
    INITIAL_STATE
  );

  const luasNumeric = Math.max(
    0,
    Number(luasInput.replace(",", ".")) || 0
  );
  const luasM2 = Math.round(luasNumeric * 10000);
  const luasRu = Math.round(luasM2 / 14);

  const selectedKuota =
    KUOTA_TERKALIBRASI_MALANG.find((k) => k.id === komoditasId) ??
    KUOTA_TERKALIBRASI_MALANG[0];

  const sim = hitungSimulasiKuota(
    selectedKuota.luasAktifHa,
    selectedKuota.batasAmanHa,
    luasNumeric
  );

  const isZonaMerah = sim.statusSesudah === "penuh";
  const isZonaKuning = sim.statusSesudah === "waspada";

  const stateToastKey =
    state.status !== "idle"
      ? `${state.status}-${state.title}-${state.message}`
      : "";
  const toastOpen =
    Boolean(stateToastKey) && toastDismissedKey !== stateToastKey;

  const badgeTone = isZonaMerah
    ? "penuh"
    : isZonaKuning
    ? "waspada"
    : "aman";
  const badgeLabel = isZonaMerah
    ? `Zona Merah · Kuota Penuh ${formatAngkaId(sim.rasioSesudahPersen, 1)}%`
    : isZonaKuning
    ? `Zona Kuning · Waspada ${formatAngkaId(sim.rasioSesudahPersen, 1)}%`
    : `Zona Hijau · Aman ${formatAngkaId(sim.rasioSesudahPersen, 1)}%`;

  return (
    <div className="flex flex-col gap-6">
      {/* Header Perencana Tanam */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <IconPerencanaTanam size={44} className="shrink-0" />
          <div>
            <RiseTitle
              text="Perencana Tanam & Simulasi Kuota"
              as="h1"
              className="font-display text-2xl font-bold text-ink sm:text-[30px]"
            />
            <p className="mt-1 text-sm text-ink-muted">
              Hitung dampak luas tanam terhadap kuota aman Kec. Pujon secara
              otomatis sebelum menanam.
            </p>
          </div>
        </div>

        <Link
          href="/dasbor/petani/peta"
          className={buttonVariants({ variant: "secondary", size: "md" })}
        >
          Lihat Peta Zonasi
        </Link>
      </div>

      {/* Tab Pintasan Uji 3 Status Zona Terkalibrasi */}
      <div className="flex flex-wrap items-center gap-2">
        {SIMULASI_OPTIONS.map((opt) => {
          const active = komoditasId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setKomoditasId(opt.id);
                setLuasInput("0.35");
              }}
              className={[
                "relative inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                active
                  ? "text-surface"
                  : "bg-surface text-ink shadow-card-sm hover:bg-surface-soft",
              ].join(" ")}
            >
              {active ? <SlidingPill layoutId="simulasi-zona-pill" /> : null}
              <span className="relative z-10">{opt.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Kiri (7 col): Formulir Rencana Tanam (Zod 4 + useActionState) */}
        <Land index={0} className="lg:col-span-7">
        <section className="rounded-[24px] bg-surface p-6 shadow-card sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink">
            Detail Rencana Tanam Baru
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Rentang valid 0,05–50,00 ha per petak dengan perkiraan tanggal panen
            minimal 14 hari dari hari ini.
          </p>

          <form action={formAction} noValidate className="mt-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rt-lahan"
                  className="text-xs font-bold text-ink"
                >
                  Petak Lahan Terdaftar
                </label>
                <TanaruvaSelect
                  id="rt-lahan"
                  name="lahanNama"
                  ariaLabel="Petak Lahan Terdaftar"
                  value={lahanNama}
                  onChange={setLahanNama}
                  options={[
                    {
                      value: "Lereng Timur Ngroto (0,60 ha)",
                      label: "Lereng Timur Ngroto (0,60 ha)",
                    },
                    {
                      value: "Lahan Blok A Pandesari (0,80 ha)",
                      label: "Lahan Blok A Pandesari (0,80 ha)",
                    },
                  ]}
                />
                {state.fieldErrors?.lahanNama ? (
                  <p className="text-xs font-semibold text-penuh-text">
                    {state.fieldErrors.lahanNama}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rt-komoditas"
                  className="text-xs font-bold text-ink"
                >
                  Komoditas Rencana Tanam
                </label>
                <TanaruvaSelect
                  id="rt-komoditas"
                  name="komoditasId"
                  ariaLabel="Komoditas Rencana Tanam"
                  value={komoditasId}
                  onChange={(val) => setKomoditasId(val as KomoditasId)}
                  options={[
                    {
                      value: "pujon-cabai-rawit",
                      label: "Cabai Rawit (Kec. Pujon)",
                    },
                    {
                      value: "pujon-kubis",
                      label: "Kubis Dataran Tinggi (Kec. Pujon)",
                    },
                    {
                      value: "pujon-bawang-merah",
                      label: "Bawang Merah (Kec. Pujon)",
                    },
                  ]}
                />
                {state.fieldErrors?.komoditasId ? (
                  <p className="text-xs font-semibold text-penuh-text">
                    {state.fieldErrors.komoditasId}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rt-luas"
                  className="text-xs font-bold text-ink"
                >
                  Luas Tanam (hektare)
                </label>
                <input
                  id="rt-luas"
                  name="luasHa"
                  type="number"
                  step="0.05"
                  min="0.05"
                  max="50"
                  value={luasInput}
                  onChange={(e) => setLuasInput(e.target.value)}
                  className="min-h-12 w-full rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
                />
                <p className="rounded-[12px] bg-aman-soft px-3 py-1.5 text-xs font-semibold text-forest tabular-nums">
                  Konversi otomatis: {luasRu.toLocaleString("id-ID")} ru ={" "}
                  {luasM2.toLocaleString("id-ID")} m&sup2; ={" "}
                  {formatAngkaId(luasNumeric)} ha
                </p>
                {state.fieldErrors?.luasHa ? (
                  <p className="text-xs font-semibold text-penuh-text">
                    {state.fieldErrors.luasHa}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rt-panen"
                  className="text-xs font-bold text-ink"
                >
                  Perkiraan Tanggal Panen
                </label>
                <input
                  id="rt-panen"
                  name="tanggalPanen"
                  type="date"
                  value={tanggalPanen}
                  onChange={(e) => setTanggalPanen(e.target.value)}
                  className="min-h-12 w-full rounded-[14px] bg-surface-soft px-4 text-sm font-medium text-ink tabular-nums focus:outline-2 focus:outline-forest"
                />
                <p className="text-xs text-ink-muted">
                  Minimal 14 hari dari tanggal hari ini agar jadwal serapan
                  akurat.
                </p>
                {state.fieldErrors?.tanggalPanen ? (
                  <p className="text-xs font-semibold text-penuh-text">
                    {state.fieldErrors.tanggalPanen}
                  </p>
                ) : null}
              </div>
            </div>

            {/* 1 CTA Primer sesuai kondisi zona: Zona Merah -> Pilih Kubis Sebagai Alternatif; Aman/Kuning -> Simpan Rencana Tanam */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {isZonaMerah ? (
                <>
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    onClick={() => setKomoditasId("pujon-kubis")}
                  >
                    Pilih Kubis Sebagai Alternatif
                  </Button>
                  <Button
                    type="submit"
                    variant="secondary"
                    size="lg"
                    isLoading={isPending}
                  >
                    Uji Validasi Kuota Merah
                  </Button>
                </>
              ) : (
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isPending}
                  loadingLabel="Menyimpan rencana..."
                >
                  Simpan Rencana Tanam
                </Button>
              )}
            </div>
          </form>
        </section>
        </Land>

        {/* Kanan (5 col): Panel Hasil Simulasi Kuota Terkalibrasi Langsung */}
        <Land index={1} className="lg:col-span-5">
        <aside className="flex flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-card">
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Simulasi Kuota Wilayah · Hitung Otomatis
            </p>
            <h2 className="font-display text-xl font-bold text-ink">
              {selectedKuota.komoditas} · Kec. {selectedKuota.kecamatan}
            </h2>
            <div>
              <StatusBadge tone={badgeTone}>{badgeLabel}</StatusBadge>
            </div>
          </div>

          <div
            className={[
              "flex flex-col gap-3 rounded-[16px] p-4",
              isZonaMerah
                ? "bg-penuh-bg"
                : isZonaKuning
                ? "bg-waspada-soft"
                : "bg-aman-soft",
            ].join(" ")}
          >
            <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
              <div className="rounded-[12px] bg-surface p-3">
                <p className="text-ink-muted">Sebelum Tambah</p>
                <p className="mt-1 font-display text-base font-bold text-ink">
                  <CountUp value={sim.luasSebelumHa} decimals={2} delay={0} duration={0.45} />{" "}
                  / {formatAngkaId(sim.batasAmanHa, 0)} ha
                </p>
                <p className="mt-0.5 font-semibold text-ink-muted">
                  Rasio{" "}
                  <CountUp
                    value={sim.rasioSebelumPersen}
                    decimals={1}
                    suffix="%"
                    delay={0}
                    duration={0.45}
                  />
                </p>
              </div>
              <div className="rounded-[12px] bg-surface p-3">
                <p className="text-ink-muted">
                  Sesudah +{formatAngkaId(luasNumeric)} ha
                </p>
                <p
                  className={[
                    "mt-1 font-display text-base font-bold",
                    isZonaMerah
                      ? "text-penuh-text"
                      : isZonaKuning
                      ? "text-waspada-text"
                      : "text-forest",
                  ].join(" ")}
                >
                  <CountUp value={sim.luasSesudahHa} decimals={2} delay={0} duration={0.45} />{" "}
                  / {formatAngkaId(sim.batasAmanHa, 0)} ha
                </p>
                <p
                  className={[
                    "mt-0.5 font-bold",
                    isZonaMerah
                      ? "text-penuh-text"
                      : isZonaKuning
                      ? "text-waspada-text"
                      : "text-forest",
                  ].join(" ")}
                >
                  Rasio{" "}
                  <CountUp
                    value={sim.rasioSesudahPersen}
                    decimals={1}
                    suffix="%"
                    delay={0}
                    duration={0.45}
                  />
                </p>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface">
              <AnimatedBar
                percent={Math.min(100, sim.rasioSesudahPersen)}
                delay={0}
                duration={0.55}
                className={[
                  "rounded-full",
                  isZonaMerah
                    ? "bg-danger"
                    : isZonaKuning
                    ? "bg-waspada-accent"
                    : "bg-leaf",
                ].join(" ")}
              />
            </div>

            <p className="text-xs leading-relaxed text-ink">
              {isZonaMerah
                ? `Tambah ${formatAngkaId(luasNumeric)} ha mendorong kuota dari ${formatAngkaId(sim.rasioSebelumPersen, 1)}% ke ${formatAngkaId(sim.rasioSesudahPersen, 1)}% (Zona Merah). Pilih alternatif Zona Hijau di bawah agar harga panen tetap terjaga.`
                : isZonaKuning
                ? `Kuota berada di Zona Kuning (${formatAngkaId(sim.rasioSebelumPersen, 1)}% -> ${formatAngkaId(sim.rasioSesudahPersen, 1)}%). Anda tetap dapat menjadwalkan tanam sambil memantau serapan mitra.`
                : `Kuota berada di Zona Hijau (${formatAngkaId(sim.rasioSebelumPersen, 1)}% -> ${formatAngkaId(sim.rasioSesudahPersen, 1)}%). Sangat direkomendasikan dengan permintaan mitra ${selectedKuota.permintaanMitraTon} ton bulan ini.`}
            </p>
          </div>

          {/* Kartu Alternatif Komoditas Aman */}
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-bold tracking-wider text-ink-muted uppercase">
              Rekomendasi Komoditas Aman Pujon
            </p>
            <div className="flex items-center justify-between gap-3 rounded-[14px] bg-surface-sage p-3.5">
              <div>
                <p className="text-sm font-bold text-ink">
                  #1 Kubis Dataran Tinggi · Skor 91/100
                </p>
                <p className="text-xs text-ink-muted tabular-nums">
                  Zona Hijau 42,0% → 42,2% · Mitra butuh 42 ton · Rp13.094/kg
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setKomoditasId("pujon-kubis")}
              >
                Pilih
              </Button>
            </div>
          </div>
        </aside>
        </Land>
      </div>

      <Toast
        open={toastOpen}
        variant={state.status === "error" ? "error" : "success"}
        title={state.title ?? ""}
        description={state.message ?? ""}
        actionLabel={
          state.status === "error" ? "Pilih Kubis Zona Hijau" : undefined
        }
        onAction={
          state.status === "error"
            ? () => {
                setKomoditasId("pujon-kubis");
                setToastDismissedKey(stateToastKey);
              }
            : undefined
        }
        onClose={() => setToastDismissedKey(stateToastKey)}
      />
    </div>
  );
}
