export type UserRole = "petani" | "mitra_serap" | "pemantau";

export type ZoneStatus = "aman" | "waspada" | "penuh" | "netral";
export type NeracaStatus = "surplus" | "seimbang" | "defisit" | "netral";

export interface LiveProfileStats {
  jumlahLahan: number;
  totalLuasLahanHa: number;
  tawaranMasukMenunggu: number;
  kesepakatanAktifDiterima: number;
  kebutuhanAktifCount: number;
  totalKesepakatanCount: number;
  antreanVerifikasiCount: number;
  unreadNotificationsCount: number;
}

export interface UserProfile {
  id: string;
  role: UserRole;
  nama: string;
  inisial: string;
  email: string;
  organisasi: string;
  kecamatanId?: string;
  wilayah: string;
  whatsapp: string;
  badgeVerifikasi: string;
  statusVerifikasi: "Terverifikasi" | "Menunggu Validasi";
  ringkasanMetrik: string;
  kodeInstansi?: string;
  canManageKodeInstansi?: boolean;
  kesepakatanAktifDiterima: number;
  stats?: LiveProfileStats;
}

export interface KuotaKomoditas {
  id: string;
  kecamatan: string;
  kodePos: string;
  komoditas: string;
  luasAktifHa: number;
  batasAmanHa: number;
  luasTerverifikasiHa: number;
  luasMenungguVerifikasiHa: number;
  statusZona: ZoneStatus;
  statusNeraca: NeracaStatus;
  permintaanMitraTon: number;
}

export interface SimulasiKuotaResult {
  luasSebelumHa: number;
  luasSesudahHa: number;
  batasAmanHa: number;
  rasioSebelumPersen: number;
  rasioSesudahPersen: number;
  statusSebelum: ZoneStatus;
  statusSesudah: ZoneStatus;
}

/**
 * Menghitung rasio & status zona kuota tanam berdasarkan ambang resmi Tanaruva:
 * - < 75%   : Zona Hijau (Aman)
 * - 75%–95% : Zona Kuning (Waspada)
 * - >= 95%  : Zona Merah (Kuota Penuh)
 */
export function tentukanStatusZona(
  rasioPersen: number,
  batasAmanHa: number
): ZoneStatus {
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
    batasAmanHa > 0
      ? Number(((luasAktifHa / batasAmanHa) * 100).toFixed(1))
      : 0;
  const rasioSesudahPersen =
    batasAmanHa > 0
      ? Number(((luasSesudahHa / batasAmanHa) * 100).toFixed(1))
      : 0;

  return {
    luasSebelumHa: luasAktifHa,
    luasSesudahHa,
    batasAmanHa,
    rasioSebelumPersen,
    rasioSesudahPersen,
    statusSebelum: tentukanStatusZona(rasioSebelumPersen, batasAmanHa),
    statusSesudah: tentukanStatusZona(rasioSesudahPersen, batasAmanHa),
  };
}

export function formatAngkaId(nilai: number, desimal = 2): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal,
  }).format(nilai);
}

export function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}
