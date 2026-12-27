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
  ambilKuotaKecamatanAction,
  simpanRencanaTanamAction,
} from "@/lib/actions/petani-actions";
import type { DasborActionState } from "@/lib/actions/shared";
import {
  formatAngkaId,
  hitungSimulasiKuota,
  type KuotaKomoditas,
} from "@/lib/domain";

const INITIAL_STATE: DasborActionState = { status: "idle" };

export interface PerencanaLahanOption {
  id: string;
  namaPetak: string;
  kecamatanId: string;
  kecamatan: string;
  luasHa: number;
  sisaLuasHa: number;
}

const DEFAULT_FALLBACK_KUOTA: KuotaKomoditas = {
  id: "kubis-dataran-tinggi",
  kecamatan: "Kabupaten Malang",
  kodePos: "",
  komoditas: "Kubis Dataran Tinggi",
  luasAktifHa: 0,
  batasAmanHa: 200,
  luasTerverifikasiHa: 0,
  luasMenungguVerifikasiHa: 0,
  statusZona: "aman",
  statusNeraca: "seimbang",
  permintaanMitraTon: 0,
};

export function PerencanaTanamClient({
  initialLahan = [],
  initialKuota = [],
}: {
  initialLahan?: PerencanaLahanOption[];
  initialKuota?: KuotaKomoditas[];
}) {
  const [kuotaList, setKuotaList] = React.useState<KuotaKomoditas[]>(
    initialKuota.length > 0 ? initialKuota : [DEFAULT_FALLBACK_KUOTA]
  );
  const [selectedLahanId, setSelectedLahanId] = React.useState<string>(
    initialLahan[0]?.id ?? ""
  );
  const [selectedKuotaId, setSelectedKuotaId] = React.useState<string>(
    initialKuota[0]?.id ?? DEFAULT_FALLBACK_KUOTA.id
  );
  const [luasInput, setLuasInput] = React.useState("0.35");
  const [tanggalPanen, setTanggalPanen] = React.useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 75);
    return d.toISOString().slice(0, 10);
  });
  const [isLoadingKuota, startLoadKuota] = React.useTransition();
  const [toastDismissedKey, setToastDismissedKey] = React.useState<string>("");

  const [state, formAction, isPending] = React.useActionState(
    simpanRencanaTanamAction,
    INITIAL_STATE
  );

  const selectedLahan =
    initialLahan.find((l) => l.id === selectedLahanId) ?? initialLahan[0];

  const handleSelectLahan = (nextId: string) => {
    setSelectedLahanId(nextId);
    const nextLahan = initialLahan.find((l) => l.id === nextId);
    if (!nextLahan) return;

    startLoadKuota(async () => {
      const fresh = await ambilKuotaKecamatanAction(nextLahan.kecamatanId);
      if (fresh.length > 0) {
        setKuotaList(fresh);
        setSelectedKuotaId(fresh[0]!.id);
      }
    });
  };

  const selectedKuota =
    kuotaList.find((k) => k.id === selectedKuotaId) ??
    kuotaList[0] ??
    DEFAULT_FALLBACK_KUOTA;

  const safeAlternative =
    kuotaList.find(
      (k) => k.statusZona === "aman" && k.id !== selectedKuota.id
    ) ?? kuotaList.find((k) => k.statusZona === "aman");

  const luasNumeric = Math.max(0, Number(luasInput.replace(",", ".")) || 0);
  const luasM2 = Math.round(luasNumeric * 10000);
  const luasRu = Math.round(luasM2 / 14);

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

  const badgeTone = isZonaMerah ? "penuh" : isZonaKuning ? "waspada" : "aman";
  const badgeLabel = isZonaMerah
    ? `Zona Merah · Kuota Penuh ${formatAngkaId(sim.rasioSesudahPersen, 1)}%`
    : isZonaKuning
    ? `Zona Kuning · Waspada ${formatAngkaId(sim.rasioSesudahPersen, 1)}%`
    : `Zona Hijau · Aman ${formatAngkaId(sim.rasioSesudahPersen, 1)}%`;

  if (initialLahan.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-start gap-3.5">
          <IconPerencanaTanam size={44} className="shrink-0" />
          <div>
            <RiseTitle
              text="Perencana Tanam & Simulasi Kuota"
              as="h1"
              className="font-display text-2xl font-bold text-ink sm:text-[30px]"
            />
            <p className="mt-1 text-sm text-ink-muted">
              Simulasikan luas tanam terhadap batas kuota aman kecamatan Anda
              secara langsung dari basis data Tanaruva.
            </p>
          </div>
        </div>

        <section className="flex max-w-xl flex-col items-start gap-4 rounded-[24px] bg-surface p-8 shadow-card">
          <StatusBadge tone="waspada" size="sm">
            DAFTARKAN LAHAN TERLEBIH DAHULU
          </StatusBadge>
          <h2 className="font-display text-xl font-bold text-ink">
            Belum Ada Petak Lahan Aktif di Akun Anda
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Tambahkan minimal 1 petak lahan di menu Manajemen Lahan agar sistem
            dapat membaca sisa luas petak dan kuota aman kecamatan Anda secara
            otomatis.
          </p>
          <Link
            href="/dasbor/petani/lahan"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            + Daftarkan Lahan Pertama
          </Link>
        </section>
      </div>
    );
  }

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
              Hitung dampak luas tanam terhadap kuota aman Kec.{" "}
              {selectedLahan?.kecamatan ?? selectedKuota.kecamatan} secara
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

      {/* Tab Pintasan Komoditas Live di Kecamatan Lahan Terpilih */}
      <div className="flex flex-wrap items-center gap-2">
        {kuotaList.slice(0, 6).map((k) => {
          const active = selectedKuota.id === k.id;
          const zonaShort =
            k.statusZona === "penuh"
              ? "Zona Merah"
              : k.statusZona === "waspada"
              ? "Zona Kuning"
              : "Zona Hijau";
          return (
            <button
              key={k.id}
              type="button"
              disabled={isLoadingKuota}
              onClick={() => setSelectedKuotaId(k.id)}
              className={[
                "relative inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                active
                  ? "text-surface"
                  : "bg-surface text-ink shadow-card-sm hover:bg-surface-soft",
              ].join(" ")}
            >
              {active ? <SlidingPill layoutId="simulasi-zona-pill" /> : null}
              <span className="relative z-10">
                {k.komoditas} ({zonaShort})
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Kiri (7 col): Formulir Rencana Tanam */}
        <Land index={0} className="lg:col-span-7">
          <section className="rounded-[24px] bg-surface p-6 shadow-card sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink">
              Detail Rencana Tanam Baru
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Rentang valid 0,05–50,00 ha per petak (tidak melebihi sisa luas
              aktif petak) dengan perkiraan tanggal panen minimal 14 hari dari
              hari ini.
            </p>

            <form
              action={formAction}
              noValidate
              className="mt-6 flex flex-col gap-5"
            >
              <input
                type="hidden"
                name="lahanId"
                value={selectedLahan?.id ?? ""}
              />
              <input
                type="hidden"
                name="lahanNama"
                value={
                  selectedLahan
                    ? `${selectedLahan.namaPetak} (${formatAngkaId(selectedLahan.luasHa)} ha)`
                    : ""
                }
              />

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
                    name="lahanIdSelect"
                    ariaLabel="Petak Lahan Terdaftar"
                    value={selectedLahan?.id ?? ""}
                    onChange={handleSelectLahan}
                    options={initialLahan.map((opt) => ({
                      value: opt.id,
                      label: `${opt.namaPetak} · Kec. ${opt.kecamatan} (sisa ${formatAngkaId(opt.sisaLuasHa)} ha)`,
                    }))}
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
                    value={selectedKuota.id}
                    onChange={(val) => setSelectedKuotaId(val)}
                    options={kuotaList.map((k) => ({
                      value: k.id,
                      label: `${k.komoditas} (Kec. ${k.kecamatan})`,
                    }))}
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

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {isZonaMerah && safeAlternative ? (
                  <>
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      onClick={() => setSelectedKuotaId(safeAlternative.id)}
                    >
                      Pilih {safeAlternative.komoditas.split(" ")[0]} Sebagai
                      Alternatif
                    </Button>
                    <Button
                      type="submit"
                      variant="secondary"
                      size="lg"
                      isLoading={isPending}
                    >
                      Tetap Uji Validasi Server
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

        {/* Kanan (5 col): Panel Hasil Simulasi Kuota */}
        <Land index={1} className="lg:col-span-5">
          <aside className="flex flex-col gap-5 rounded-[24px] bg-surface p-6 shadow-card">
            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                Simulasi Kuota Wilayah · Data Live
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
                    <CountUp
                      value={sim.luasSebelumHa}
                      decimals={2}
                      delay={0}
                      duration={0.45}
                    />{" "}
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
                    <CountUp
                      value={sim.luasSesudahHa}
                      decimals={2}
                      delay={0}
                      duration={0.45}
                    />{" "}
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
                  ? `Tambah ${formatAngkaId(luasNumeric)} ha mendorong kuota dari ${formatAngkaId(sim.rasioSebelumPersen, 1)}% ke ${formatAngkaId(sim.rasioSesudahPersen, 1)}% (Zona Merah). Pilih alternatif Zona Hijau agar harga panen tetap terjaga.`
                  : isZonaKuning
                  ? `Kuota berada di Zona Kuning (${formatAngkaId(sim.rasioSebelumPersen, 1)}% -> ${formatAngkaId(sim.rasioSesudahPersen, 1)}%). Anda tetap dapat menjadwalkan tanam sambil memantau serapan mitra.`
                  : `Kuota berada di Zona Hijau (${formatAngkaId(sim.rasioSebelumPersen, 1)}% -> ${formatAngkaId(sim.rasioSesudahPersen, 1)}%). Permintaan mitra aktif tercatat ${selectedKuota.permintaanMitraTon} ton.`}
              </p>
            </div>

            {safeAlternative ? (
              <div className="flex flex-col gap-2.5">
                <p className="text-xs font-bold tracking-wider text-ink-muted uppercase">
                  Rekomendasi Komoditas Aman {safeAlternative.kecamatan}
                </p>
                <div className="flex items-center justify-between gap-3 rounded-[14px] bg-surface-sage p-3.5">
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {safeAlternative.komoditas}
                    </p>
                    <p className="text-xs text-ink-muted tabular-nums">
                      Zona Hijau · {formatAngkaId(safeAlternative.luasAktifHa)} /{" "}
                      {formatAngkaId(safeAlternative.batasAmanHa, 0)} ha · Mitra
                      butuh {safeAlternative.permintaanMitraTon} ton
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedKuotaId(safeAlternative.id)}
                  >
                    Pilih
                  </Button>
                </div>
              </div>
            ) : null}
          </aside>
        </Land>
      </div>

      <Toast
        open={toastOpen}
        variant={state.status === "error" ? "error" : "success"}
        title={state.title ?? ""}
        description={state.message ?? ""}
        actionLabel={
          state.status === "error" && safeAlternative
            ? `Pilih ${safeAlternative.komoditas.split(" ")[0]} Zona Hijau`
            : undefined
        }
        onAction={
          state.status === "error" && safeAlternative
            ? () => {
                setSelectedKuotaId(safeAlternative.id);
                setToastDismissedKey(stateToastKey);
              }
            : undefined
        }
        onClose={() => setToastDismissedKey(stateToastKey)}
      />
    </div>
  );
}
