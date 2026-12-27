import { query, withTransaction } from "../../config/db";
import { AppError } from "../../utils/errors";
import { hitungSimulasiKuota, tentukanStatusZona } from "../../utils/quota";
import { toNumber } from "../../utils/response";
import type {
  CreateRencanaTanamBody,
  UpdateRencanaTanamBody,
} from "../../validators/petani.validator";
import { notifyAllPemantauSafe } from "../notification.service";

interface RencanaJoinRow {
  id: string;
  user_id: string;
  lahan_id: string;
  nama_petak: string;
  kecamatan_id: string;
  kecamatan_nama: string;
  komoditas_id: string;
  komoditas_nama: string;
  kuota_komoditas_id: string | null;
  luas_tanam_ha: string;
  tanggal_tanam: Date | string;
  estimasi_panen_tanggal: Date | string;
  estimasi_hasil_ton: string;
  status: string;
  status_verifikasi: string;
  catatan_ppl: string | null;
  created_at: Date | string;
}

function mapRencana(row: RencanaJoinRow) {
  return {
    id: row.id,
    userId: row.user_id,
    lahanId: row.lahan_id,
    namaPetak: row.nama_petak,
    kecamatanId: row.kecamatan_id,
    kecamatan: row.kecamatan_nama,
    komoditasId: row.komoditas_id,
    komoditas: row.komoditas_nama,
    kuotaKomoditasId: row.kuota_komoditas_id,
    luasTanamHa: toNumber(row.luas_tanam_ha),
    tanggalTanam: row.tanggal_tanam,
    estimasiPanenTanggal: row.estimasi_panen_tanggal,
    estimasiHasilTon: toNumber(row.estimasi_hasil_ton),
    status: row.status,
    statusVerifikasi: row.status_verifikasi,
    catatanPpl: row.catatan_ppl,
    createdAt: row.created_at,
  };
}

export async function listRencanaTanamPetani(userId: string) {
  const result = await query<RencanaJoinRow>(
    `SELECT rt.*, l.nama_petak, kec.nama AS kecamatan_nama, kom.nama AS komoditas_nama
     FROM rencana_tanam rt
     JOIN lahan l ON l.id = rt.lahan_id
     JOIN kecamatan kec ON kec.id = rt.kecamatan_id
     JOIN komoditas kom ON kom.id = rt.komoditas_id
     WHERE rt.user_id = $1
     ORDER BY rt.created_at DESC`,
    [userId]
  );

  return result.rows.map(mapRencana);
}

export async function getRencanaTanamById(id: string, userId: string) {
  const result = await query<RencanaJoinRow>(
    `SELECT rt.*, l.nama_petak, kec.nama AS kecamatan_nama, kom.nama AS komoditas_nama
     FROM rencana_tanam rt
     JOIN lahan l ON l.id = rt.lahan_id
     JOIN kecamatan kec ON kec.id = rt.kecamatan_id
     JOIN komoditas kom ON kom.id = rt.komoditas_id
     WHERE rt.id = $1 AND rt.user_id = $2`,
    [id, userId]
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "RENCANA_TANAM_NOT_FOUND", "Rencana tanam tidak ditemukan.");
  }

  return mapRencana(row);
}

export async function createRencanaTanam(
  userId: string,
  input: CreateRencanaTanamBody
) {
  const createdId = await withTransaction(async (client) => {
    const lahanRes = await client.query<{
      id: string;
      kecamatan_id: string;
      luas_ha: string;
      nama_petak: string;
    }>(
      `SELECT id, kecamatan_id, luas_ha, nama_petak
       FROM lahan
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [input.lahanId, userId]
    );

    const lahan = lahanRes.rows[0];
    if (!lahan) {
      throw new AppError(
        404,
        "LAHAN_NOT_FOUND",
        "Petak lahan tidak ditemukan atau bukan milik akun Anda."
      );
    }

    const usedRes = await client.query<{ terpakai: string }>(
      `SELECT COALESCE(SUM(luas_tanam_ha), 0) AS terpakai
       FROM rencana_tanam
       WHERE lahan_id = $1 AND status IN ('terjadwal', 'aktif')`,
      [lahan.id]
    );

    const luasLahan = toNumber(lahan.luas_ha);
    const luasTerpakai = toNumber(usedRes.rows[0]?.terpakai);
    const sisaLuas = Number((luasLahan - luasTerpakai).toFixed(2));

    if (input.luasTanamHa > sisaLuas) {
      throw new AppError(
        400,
        "LAHAN_CAPACITY_EXCEEDED",
        `Luas tanam (${input.luasTanamHa.toFixed(2)} ha) melebihi sisa luas aktif pada ${lahan.nama_petak} (${sisaLuas.toFixed(2)} ha).`,
        { sisaLuasHa: sisaLuas, dimintaHa: input.luasTanamHa }
      );
    }

    const komRes = await client.query<{
      id: string;
      nama: string;
      estimasi_ton_per_ha: string;
    }>(
      "SELECT id, nama, estimasi_ton_per_ha FROM komoditas WHERE id = $1",
      [input.komoditasId]
    );
    const komoditas = komRes.rows[0];
    if (!komoditas) {
      throw new AppError(404, "KOMODITAS_NOT_FOUND", "Komoditas tidak ditemukan.");
    }

    const kuotaRes = await client.query<{
      id: string;
      luas_aktif_ha: string;
      batas_aman_ha: string;
      luas_menunggu_verifikasi_ha: string;
    }>(
      `SELECT id, luas_aktif_ha, batas_aman_ha, luas_menunggu_verifikasi_ha
       FROM kuota_komoditas
       WHERE kecamatan_id = $1 AND komoditas_id = $2
       FOR UPDATE`,
      [lahan.kecamatan_id, komoditas.id]
    );

    const kuota = kuotaRes.rows[0];
    let kuotaId: string | null = null;

    if (kuota) {
      kuotaId = kuota.id;
      const simulasi = hitungSimulasiKuota(
        toNumber(kuota.luas_aktif_ha),
        toNumber(kuota.batas_aman_ha),
        input.luasTanamHa
      );

      if (simulasi.melewatiZonaMerah) {
        const altRes = await client.query<{
          komoditas_id: string;
          nama: string;
          luas_aktif_ha: string;
          batas_aman_ha: string;
        }>(
          `SELECT kk.komoditas_id, kom.nama, kk.luas_aktif_ha, kk.batas_aman_ha
           FROM kuota_komoditas kk
           JOIN komoditas kom ON kom.id = kk.komoditas_id
           WHERE kk.kecamatan_id = $1 AND kk.status_zona = 'aman'
           LIMIT 3`,
          [lahan.kecamatan_id]
        );

        throw new AppError(
          409,
          "QUOTA_RED_ZONE_EXCEEDED",
          `Rencana tanam ditolak karena ${komoditas.nama} menembus Zona Merah (${simulasi.luasSesudahHa} / ${simulasi.batasAmanHa} ha · ${simulasi.rasioSesudahPersen}%). Pilih komoditas alternatif Zona Hijau.`,
          {
            simulasi,
            alternatifAman: altRes.rows.map((a) => ({
              komoditasId: a.komoditas_id,
              nama: a.nama,
              luasAktifHa: toNumber(a.luas_aktif_ha),
              batasAmanHa: toNumber(a.batas_aman_ha),
            })),
          }
        );
      }

      await client.query(
        `UPDATE kuota_komoditas
         SET luas_aktif_ha = $1,
             luas_menunggu_verifikasi_ha = luas_menunggu_verifikasi_ha + $2,
             status_zona = $3
         WHERE id = $4`,
        [simulasi.luasSesudahHa, input.luasTanamHa, simulasi.statusSesudah, kuota.id]
      );
    }

    const estimasiHasilTon = Number(
      (input.luasTanamHa * toNumber(komoditas.estimasi_ton_per_ha)).toFixed(2)
    );

    const inserted = await client.query<{ id: string }>(
      `INSERT INTO rencana_tanam (
         user_id, lahan_id, kecamatan_id, komoditas_id, kuota_komoditas_id,
         luas_tanam_ha, tanggal_tanam, estimasi_panen_tanggal, estimasi_hasil_ton,
         status, status_verifikasi
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'terjadwal', 'menunggu')
       RETURNING id`,
      [
        userId,
        lahan.id,
        lahan.kecamatan_id,
        komoditas.id,
        kuotaId,
        input.luasTanamHa,
        input.tanggalTanam,
        input.estimasiPanenTanggal,
        estimasiHasilTon,
      ]
    );

    await client.query(
      `UPDATE kecamatan
       SET luas_aktif_ha = luas_aktif_ha + $1,
           menunggu_verifikasi_ha = menunggu_verifikasi_ha + $1,
           jumlah_rencana_aktif = jumlah_rencana_aktif + 1
       WHERE id = $2`,
      [input.luasTanamHa, lahan.kecamatan_id]
    );

    const newId = inserted.rows[0]?.id;
    if (!newId) {
      throw new Error("Gagal mencatat rencana tanam.");
    }
    return newId;
  });

  const detail = await getRencanaTanamById(createdId, userId);

  void notifyAllPemantauSafe({
    kategori: "verifikasi",
    badge: "Rencana Tanam",
    badgeTone: "waspada",
    judul: `Rencana Tanam Baru (${detail.kecamatan})`,
    deskripsi: `${detail.komoditas} ${detail.luasTanamHa.toFixed(2)} ha di ${detail.namaPetak} menunggu verifikasi PPL.`,
    primaryLabel: "Buka Verifikasi",
    primaryHref: "/dasbor/pemantau/verifikasi",
  });

  return detail;
}

export async function updateRencanaTanam(
  id: string,
  userId: string,
  input: UpdateRencanaTanamBody
) {
  const updated = await query<{ id: string }>(
    `UPDATE rencana_tanam
     SET luas_tanam_ha = COALESCE($1, luas_tanam_ha),
         tanggal_tanam = COALESCE($2, tanggal_tanam),
         estimasi_panen_tanggal = COALESCE($3, estimasi_panen_tanggal),
         status = COALESCE($4, status)
     WHERE id = $5 AND user_id = $6
     RETURNING id`,
    [
      input.luasTanamHa ?? null,
      input.tanggalTanam ?? null,
      input.estimasiPanenTanggal ?? null,
      input.status ?? null,
      id,
      userId,
    ]
  );

  if (updated.rowCount === 0) {
    throw new AppError(404, "RENCANA_TANAM_NOT_FOUND", "Rencana tanam tidak ditemukan.");
  }

  return getRencanaTanamById(id, userId);
}

export async function deleteRencanaTanam(id: string, userId: string) {
  return withTransaction(async (client) => {
    const existingRes = await client.query<{
      id: string;
      kecamatan_id: string;
      kuota_komoditas_id: string | null;
      luas_tanam_ha: string;
      status: string;
    }>(
      `SELECT id, kecamatan_id, kuota_komoditas_id, luas_tanam_ha, status
       FROM rencana_tanam
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [id, userId]
    );

    const existing = existingRes.rows[0];
    if (!existing) {
      throw new AppError(404, "RENCANA_TANAM_NOT_FOUND", "Rencana tanam tidak ditemukan.");
    }

    const luas = toNumber(existing.luas_tanam_ha);

    await client.query("DELETE FROM rencana_tanam WHERE id = $1 AND user_id = $2", [
      id,
      userId,
    ]);

    if (
      existing.kuota_komoditas_id &&
      (existing.status === "terjadwal" || existing.status === "aktif")
    ) {
      const kRes = await client.query<{ luas_aktif_ha: string; batas_aman_ha: string }>(
        `UPDATE kuota_komoditas
         SET luas_aktif_ha = GREATEST(0, luas_aktif_ha - $1),
             luas_menunggu_verifikasi_ha = GREATEST(0, luas_menunggu_verifikasi_ha - $1)
         WHERE id = $2
         RETURNING luas_aktif_ha, batas_aman_ha`,
        [luas, existing.kuota_komoditas_id]
      );

      const updatedKuota = kRes.rows[0];
      if (updatedKuota) {
        const batas = toNumber(updatedKuota.batas_aman_ha);
        const aktif = toNumber(updatedKuota.luas_aktif_ha);
        const rasio = batas > 0 ? Number(((aktif / batas) * 100).toFixed(1)) : 0;
        await client.query("UPDATE kuota_komoditas SET status_zona = $1 WHERE id = $2", [
          tentukanStatusZona(rasio, batas),
          existing.kuota_komoditas_id,
        ]);
      }

      await client.query(
        `UPDATE kecamatan
         SET luas_aktif_ha = GREATEST(0, luas_aktif_ha - $1),
             menunggu_verifikasi_ha = GREATEST(0, menunggu_verifikasi_ha - $1),
             jumlah_rencana_aktif = GREATEST(0, jumlah_rencana_aktif - 1)
         WHERE id = $2`,
        [luas, existing.kecamatan_id]
      );
    }

    return { deleted: true, id };
  });
}
