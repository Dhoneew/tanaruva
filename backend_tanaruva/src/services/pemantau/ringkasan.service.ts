import { query } from "../../config/db";
import { toNumber } from "../../utils/response";
import { listSaranPenyaluran } from "./kuota.service";

export async function getRingkasanPemantau() {
  const [
    kecRes,
    antreanLahanRes,
    antreanRencanaRes,
    antreanHamaRes,
    antreanMitraRes,
    saranRes,
  ] = await Promise.all([
    query<{
      total_kecamatan: string;
      total_luas_aktif_ha: string;
      total_terverifikasi_ha: string;
      surplus_kec: string;
      seimbang_kec: string;
      defisit_kec: string;
    }>(`
      SELECT
        COUNT(*) AS total_kecamatan,
        COALESCE(SUM(luas_aktif_ha), 0) AS total_luas_aktif_ha,
        COALESCE(SUM(terverifikasi_ha), 0) AS total_terverifikasi_ha,
        COUNT(*) FILTER (WHERE status_neraca = 'surplus') AS surplus_kec,
        COUNT(*) FILTER (WHERE status_neraca = 'seimbang') AS seimbang_kec,
        COUNT(*) FILTER (WHERE status_neraca = 'defisit') AS defisit_kec
      FROM kecamatan
    `),
    query<{ total: string }>(
      "SELECT COUNT(*) AS total FROM lahan WHERE status_verifikasi = 'menunggu'"
    ),
    query<{ total: string }>(
      "SELECT COUNT(*) AS total FROM rencana_tanam WHERE status_verifikasi = 'menunggu'"
    ),
    query<{ total: string }>(
      "SELECT COUNT(*) AS total FROM laporan_hama WHERE status_verifikasi = 'menunggu'"
    ),
    query<{ total: string }>(
      `SELECT COUNT(*) AS total
       FROM users
       WHERE role = 'mitra_serap'
         AND status_verifikasi = 'Menunggu Validasi'
         AND onboarding_selesai = TRUE
         AND is_active = TRUE`
    ),
    listSaranPenyaluran(),
  ]);

  const k = kecRes.rows[0];
  const totalKec = Number(k?.total_kecamatan ?? 33);
  const totalLuas = toNumber(k?.total_luas_aktif_ha);
  const totalVerif = toNumber(k?.total_terverifikasi_ha);
  const kecSurplus = Number(k?.surplus_kec ?? 0);
  const kecSeimbang = Number(k?.seimbang_kec ?? 0);
  const kecDefisit = Number(k?.defisit_kec ?? 0);

  const antreanLahan = Number(antreanLahanRes.rows[0]?.total ?? 0);
  const antreanRencana = Number(antreanRencanaRes.rows[0]?.total ?? 0);
  const antreanLaporanHama = Number(antreanHamaRes.rows[0]?.total ?? 0);
  const antreanMitra = Number(antreanMitraRes.rows[0]?.total ?? 0);
  const rasioVerif =
    totalLuas > 0 ? Number(((totalVerif / totalLuas) * 100).toFixed(1)) : 0;

  const amanRatio = totalKec > 0 ? ((kecSeimbang + kecSurplus) / totalKec) * 100 : 0;
  const indeksKetahanan = Math.min(
    99,
    Math.round(amanRatio * 0.6 + rasioVerif * 0.4)
  );

  return {
    totalKecamatan: totalKec,
    totalLuasAktifHa: totalLuas,
    rasioLaporanTerverifikasiPersen: rasioVerif,
    antreanVerifikasiTotal:
      antreanLahan + antreanRencana + antreanLaporanHama + antreanMitra,
    antreanLahan,
    antreanRencanaTanam: antreanRencana,
    antreanLaporanHama,
    antreanMitra,
    kecamatanSurplus: kecSurplus,
    kecamatanSeimbang: kecSeimbang,
    kecamatanDefisit: kecDefisit,
    indeksKetahanan,
    saranPenyaluran: saranRes,
  };
}
