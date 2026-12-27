"use client";

import * as React from "react";
import {
  Land,
  RiseTitle,
  StaggerRow,
} from "@/components/motion/TanaruvaMotion";
import {
  Button,
  StatusBadge,
  Toast,
  type StatusBadgeTone,
} from "@/components/ui";
import { simpanKuotaAmanAction } from "@/lib/actions/pemantau-actions";
import type { DasborActionState } from "@/lib/actions/shared";
import {
  formatAngkaId,
  tentukanStatusZona,
  type KuotaKomoditas,
} from "@/lib/domain";

const INITIAL_STATE: DasborActionState = { status: "idle" };

function statusToBadge(status: KuotaKomoditas["statusZona"]): {
  label: string;
  tone: StatusBadgeTone;
} {
  if (status === "penuh") return { label: "Zona Merah", tone: "penuh" };
  if (status === "waspada") return { label: "Zona Kuning", tone: "waspada" };
  if (status === "aman") return { label: "Zona Hijau", tone: "aman" };
  return { label: "Belum Tersedia", tone: "netral" };
}

export function KuotaAmanClient({
  initialRows = [],
}: {
  initialRows?: KuotaKomoditas[];
}) {
  const defaultRows = initialRows.filter((k) => k.batasAmanHa > 0);
  const [rows, setRows] = React.useState<KuotaKomoditas[]>(defaultRows);
  const [selectedId, setSelectedId] = React.useState<string>(
    defaultRows[0]?.id ?? ""
  );

  const [state, formAction, isPending] = React.useActionState(
    simpanKuotaAmanAction,
    INITIAL_STATE
  );
  const [lastState, setLastState] =
    React.useState<DasborActionState>(INITIAL_STATE);
  const [toastOpen, setToastOpen] = React.useState(false);

  if (state !== lastState && state.status !== "idle") {
    setLastState(state);
    setToastOpen(true);
    if (state.status === "success" && state.data) {
      const targetId = String(state.data.kecamatanId);
      const newQuota = Number(state.data.kuotaAmanBaruHa);
      setRows((prev) =>
        prev.map((item) => {
          if (item.id !== targetId) return item;
          const rasio = Number(((item.luasAktifHa / newQuota) * 100).toFixed(1));
          return {
            ...item,
            batasAmanHa: newQuota,
            statusZona: tentukanStatusZona(rasio, newQuota),
          };
        })
      );
    }
  }

  const selected = rows.find((r) => r.id === selectedId) ?? rows[0];

  if (!selected) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <RiseTitle
            text="Pengaturan Kuota Aman & Ambang Zona"
            as="h1"
            className="font-display text-2xl font-bold text-ink sm:text-[30px]"
          />
          <p className="mt-1 text-sm text-ink-muted">
            Belum ada data kuota aman komoditas yang tersedia untuk dikalibrasi.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <RiseTitle
          text="Pengaturan Kuota Aman & Ambang Zona"
          as="h1"
          className="font-display text-2xl font-bold text-ink sm:text-[30px]"
        />
        <p className="mt-1 text-sm text-ink-muted">
          Ambang zona resmi Kabupaten Malang: Hijau &lt;75%, Kuning 75–94,9%,
          Merah &ge;95%. Perubahan langsung memperbarui Peta Pangan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Tabel Kuota Aman Lurus Vertikal */}
        <Land index={0} className="lg:col-span-8">
        <div className="overflow-hidden rounded-[24px] bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="bg-forest text-xs font-bold tracking-wider text-ink-on-dark uppercase">
                  <th className="w-[180px] px-5 py-4">Kecamatan</th>
                  <th className="w-[170px] px-4 py-4">Komoditas</th>
                  <th className="w-[170px] px-4 py-4">Aktif / Kuota Aman</th>
                  <th className="w-[130px] px-4 py-4">Status</th>
                  <th className="w-[100px] px-5 py-4 text-right">Pilih</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => {
                  const rasio = Number(
                    ((row.luasAktifHa / row.batasAmanHa) * 100).toFixed(1)
                  );
                  const badge = statusToBadge(row.statusZona);
                  const isActive = row.id === selected.id;
                  return (
                    <StaggerRow
                      as="tr"
                      key={row.id}
                      index={idx}
                      baseDelay={0.08}
                      className={[
                        isActive
                          ? "bg-aman-soft"
                          : idx % 2 === 0
                          ? "bg-surface"
                          : "bg-surface-row",
                      ].join(" ")}
                    >
                      <td className="px-5 py-4 text-sm font-bold text-ink">
                        Kec. {row.kecamatan}
                      </td>
                      <td className="px-4 py-4 text-sm text-ink">
                        {row.komoditas}
                      </td>
                      <td className="px-4 py-4 text-sm font-semibold text-ink tabular-nums">
                        {formatAngkaId(row.luasAktifHa)} /{" "}
                        {formatAngkaId(row.batasAmanHa, 0)} ha ({formatAngkaId(rasio, 1)}%)
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge tone={badge.tone} size="sm" fixedWidth>
                          {badge.label}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedId(row.id)}
                        >
                          Ubah
                        </Button>
                      </td>
                    </StaggerRow>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        </Land>

        {/* Form Kalibrasi Kuota Aman */}
        <Land index={1} className="lg:col-span-4">
        <aside className="rounded-[24px] bg-surface p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-ink">
            Ubah Kuota Aman Wilayah
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Kec. {selected.kecamatan} · {selected.komoditas}
          </p>

          <form
            key={selected.id}
            action={formAction}
            noValidate
            className="mt-5 flex flex-col gap-4"
          >
            <input type="hidden" name="kecamatanId" value={selected.id} />
            <input
              type="hidden"
              name="kecamatanNama"
              value={selected.kecamatan}
            />
            <input type="hidden" name="komoditas" value={selected.komoditas} />

            <div className="rounded-[14px] bg-surface-soft p-3.5 text-xs tabular-nums">
              <p className="text-ink-muted">Luas tanam aktif saat ini</p>
              <p className="mt-0.5 font-display text-lg font-bold text-ink">
                {formatAngkaId(selected.luasAktifHa)} ha
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ka-baru" className="text-xs font-bold text-ink">
                Batas Kuota Aman Baru (ha)
              </label>
              <input
                id="ka-baru"
                name="kuotaAmanBaruHa"
                type="number"
                min="10"
                max="5000"
                defaultValue={selected.batasAmanHa}
                className="min-h-12 rounded-[14px] bg-surface-soft px-4 text-sm font-bold text-ink tabular-nums focus:outline-2 focus:outline-forest"
              />
              {state.fieldErrors?.kuotaAmanBaruHa ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {state.fieldErrors.kuotaAmanBaruHa}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ka-alasan" className="text-xs font-bold text-ink">
                Dasar Kalibrasi DTPHP / BPS
              </label>
              <textarea
                id="ka-alasan"
                name="alasanKalibrasi"
                rows={3}
                defaultValue="Penyesuaian kapasitas serapan pasar kuartal I 2027 berdasarkan data DTPHP."
                className="rounded-[14px] bg-surface-soft p-3.5 text-sm text-ink focus:outline-2 focus:outline-forest"
              />
              {state.fieldErrors?.alasanKalibrasi ? (
                <p className="text-xs font-semibold text-penuh-text">
                  {state.fieldErrors.alasanKalibrasi}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isPending}
              loadingLabel="Menyimpan kuota..."
            >
              Simpan Kuota Aman
            </Button>
          </form>
        </aside>
        </Land>
      </div>

      <Toast
        open={toastOpen}
        variant={state.status === "error" ? "error" : "success"}
        title={state.title ?? ""}
        description={state.message ?? ""}
        onClose={() => setToastOpen(false)}
      />
    </div>
  );
}
