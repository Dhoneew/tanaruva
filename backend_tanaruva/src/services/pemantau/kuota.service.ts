import { query, withTransaction } from "../../config/db";
import { AppError } from "../../utils/errors";
import { tentukanStatusZona } from "../../utils/quota";
import { toNumber } from "../../utils/response";
import type {
  UpdateKuotaAmanBody,
  UpdateSaranPenyaluranBody,
} from "../../validators/pemantau.validator";

export async function listKuotaAman() {
  const result = await query<{
    id: string;
    kecamatan_id: string;
    kecamatan_nama: string;
    komoditas_id: string;
    komoditas_nama: string;
    luas_aktif_ha: string;
    batas_aman_ha: string;
    luas_terverifikasi_ha: string;
    luas_menunggu_verifikasi_ha: string;
    status_zona: string;
    periode: string;
  }>(`
    SELECT kk.id, kk.kecamatan_id, kec.nama AS kecamatan_nama,
           kk.komoditas_id, kom.nama AS komoditas_nama,
           kk.luas_aktif_ha, kk.batas_aman_ha,
           kk.luas_terverifikasi_ha, kk.luas_menunggu_verifikasi_ha,
           kk.status_zona, kk.periode
    FROM kuota_komoditas kk
    JOIN kecamatan kec ON kec.id = kk.kecamatan_id
    JOIN komoditas kom ON kom.id = kk.komoditas_id
    ORDER BY kec.nama ASC, kom.nama ASC
  `);

  return result.rows.map((r) => {
    const luasAktifHa = toNumber(r.luas_aktif_ha);
    const batasAmanHa = toNumber(r.batas_aman_ha);
    return {
      id: r.id,
      kecamatanId: r.kecamatan_id,
      kecamatan: r.kecamatan_nama,
      komoditasId: r.komoditas_id,
      komoditas: r.komoditas_nama,
      luasAktifHa,
      batasAmanHa,
      luasTerverifikasiHa: toNumber(r.luas_terverifikasi_ha),
      luasMenungguVerifikasiHa: toNumber(r.luas_menunggu_verifikasi_ha),
      rasioKuotaPersen:
        batasAmanHa > 0 ? Number(((luasAktifHa / batasAmanHa) * 100).toFixed(1)) : 0,
      statusZona: r.status_zona,
      periode: r.periode,
    };
  });
}

export async function updateKuotaAman(
  pemantauId: string,
  kuotaId: string,
  input: UpdateKuotaAmanBody
) {
  return withTransaction(async (client) => {
    const existing = await client.query<{
      id: string;
      kecamatan_id: string;
      luas_aktif_ha: string;
      batas_aman_ha: string;
    }>(
      "SELECT id, kecamatan_id, luas_aktif_ha, batas_aman_ha FROM kuota_komoditas WHERE id = $1 FOR UPDATE",
      [kuotaId]
    );

    const row = existing.rows[0];
    if (!row) {
      throw new AppError(404, "KUOTA_NOT_FOUND", `Kuota komoditas "${kuotaId}" tidak ditemukan.`);
    }

    const luasAktif = toNumber(row.luas_aktif_ha);
    const batasLama = toNumber(row.batas_aman_ha);
    const rasioBaru = Number(((luasAktif / input.batasAmanBaruHa) * 100).toFixed(1));
    const statusZonaBaru = tentukanStatusZona(rasioBaru, input.batasAmanBaruHa);

    await client.query(
      `UPDATE kuota_komoditas
       SET batas_aman_ha = $1,
           status_zona = $2
       WHERE id = $3`,
      [input.batasAmanBaruHa, statusZonaBaru, kuotaId]
    );

    await client.query(
      `INSERT INTO riwayat_kalibrasi_kuota (
         kuota_komoditas_id, pemantau_id, batas_lama_ha, batas_baru_ha, alasan_kalibrasi
       )
       VALUES ($1, $2, $3, $4, $5)`,
      [kuotaId, pemantauId, batasLama, input.batasAmanBaruHa, input.alasanKalibrasi]
    );

    return {
      id: kuotaId,
      batasLamaHa: batasLama,
      batasAmanBaruHa: input.batasAmanBaruHa,
      luasAktifHa: luasAktif,
      rasioKuotaPersen: rasioBaru,
      statusZona: statusZonaBaru,
      alasanKalibrasi: input.alasanKalibrasi,
    };
  });
}

export async function listSaranPenyaluran() {
  const result = await query<{
    id: string;
    komoditas_id: string;
    komoditas_nama: string;
    kecamatan_asal_id: string;
    kecamatan_asal_nama: string;
    kecamatan_tujuan_id: string;
    kecamatan_tujuan_nama: string;
    surplus_asal_ton: string;
    defisit_tujuan_ton: string;
    saran_alokasi_ton: string;
    jarak_km: number;
    prioritas: string;
    status: string;
    catatan_arahan: string;
  }>(`
    SELECT sp.*,
           kom.nama AS komoditas_nama,
           ka.nama AS kecamatan_asal_nama,
           kt.nama AS kecamatan_tujuan_nama
    FROM saran_penyaluran sp
    JOIN komoditas kom ON kom.id = sp.komoditas_id
    JOIN kecamatan ka ON ka.id = sp.kecamatan_asal_id
    JOIN kecamatan kt ON kt.id = sp.kecamatan_tujuan_id
    ORDER BY
      CASE WHEN sp.prioritas = 'prioritas_defisit' THEN 0 ELSE 1 END,
      sp.created_at DESC
  `);

  return result.rows.map((r) => ({
    id: r.id,
    komoditasId: r.komoditas_id,
    komoditas: r.komoditas_nama,
    kecamatanAsalId: r.kecamatan_asal_id,
    kecamatanAsal: r.kecamatan_asal_nama,
    kecamatanTujuanId: r.kecamatan_tujuan_id,
    kecamatanTujuan: r.kecamatan_tujuan_nama,
    surplusAsalTon: toNumber(r.surplus_asal_ton),
    defisitTujuanTon: toNumber(r.defisit_tujuan_ton),
    saranAlokasiTon: toNumber(r.saran_alokasi_ton),
    jarakKm: r.jarak_km,
    prioritas: r.prioritas,
    status: r.status,
    catatanArahan: r.catatan_arahan,
  }));
}

export async function updateSaranPenyaluran(
  id: string,
  pemantauId: string,
  input: UpdateSaranPenyaluranBody
) {
  const updated = await query<{ id: string; status: string; catatan_arahan: string }>(
    `UPDATE saran_penyaluran
     SET status = $1,
         catatan_arahan = COALESCE($2, catatan_arahan),
         diproses_oleh = $3
     WHERE id = $4
     RETURNING id, status, catatan_arahan`,
    [input.status, input.catatanArahan ?? null, pemantauId, id]
  );

  const row = updated.rows[0];
  if (!row) {
    throw new AppError(404, "SARAN_NOT_FOUND", "Saran penyaluran tidak ditemukan.");
  }

  return {
    id: row.id,
    status: row.status,
    catatanArahan: row.catatan_arahan,
  };
}
