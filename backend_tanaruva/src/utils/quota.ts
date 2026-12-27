export type ZoneStatus = "aman" | "waspada" | "penuh" | "netral";
export type NeracaStatus = "surplus" | "seimbang" | "defisit" | "netral";

export interface SimulasiKuotaResult {
  luasSebelumHa: number;
  luasSesudahHa: number;
  batasAmanHa: number;
  rasioSebelumPersen: number;
  rasioSesudahPersen: number;
  statusSebelum: ZoneStatus;
  statusSesudah: ZoneStatus;
  melewatiZonaMerah: boolean;
}

/**
 * Ambang resmi zonasi kuota tanam Tanaruva:
 * - batasAmanHa <= 0 : netral (belum dikalibrasi)
 * - < 75%            : aman (Zona Hijau)
 * - 75% – 94,9%      : waspada (Zona Kuning)
 * - >= 95%           : penuh (Zona Merah)
 */
export function tentukanStatusZona(rasioPersen: number, batasAmanHa: number): ZoneStatus {
  if (batasAmanHa <= 0) return "netral";
  if (rasioPersen >= 95) return "penuh";
  if (rasioPersen >= 75) return "waspada";
  return "aman";
}

export function hitungSimulasiKuota(
  luasAktifHa: number,
  batasAmanHa: number,
  tambahanHa: number
): SimulasiKuotaResult {
  const luasSesudahHa = Number((luasAktifHa + tambahanHa).toFixed(2));
  const rasioSebelumPersen =
    batasAmanHa > 0 ? Number(((luasAktifHa / batasAmanHa) * 100).toFixed(1)) : 0;
  const rasioSesudahPersen =
    batasAmanHa > 0 ? Number(((luasSesudahHa / batasAmanHa) * 100).toFixed(1)) : 0;
  const statusSebelum = tentukanStatusZona(rasioSebelumPersen, batasAmanHa);
  const statusSesudah = tentukanStatusZona(rasioSesudahPersen, batasAmanHa);

  return {
    luasSebelumHa: Number(luasAktifHa.toFixed(2)),
    luasSesudahHa,
    batasAmanHa: Number(batasAmanHa.toFixed(2)),
    rasioSebelumPersen,
    rasioSesudahPersen,
    statusSebelum,
    statusSesudah,
    melewatiZonaMerah: statusSesudah === "penuh",
  };
}
