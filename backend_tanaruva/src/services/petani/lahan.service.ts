import { query, withTransaction } from "../../config/db";
import { AppError } from "../../utils/errors";
import { toNumber } from "../../utils/response";
import type {
  CreateLahanBody,
  UpdateLahanBody,
} from "../../validators/petani.validator";
import { notifyAllPemantauSafe } from "../notification.service";

interface LahanJoinRow {
  id: string;
  user_id: string;
  kecamatan_id: string;
  kecamatan_nama: string;
  nama_petak: string;
  desa_blok: string;
  luas_ha: string;
  komoditas_aktif: string;
  latitude: string | null;
  longitude: string | null;
  status_verifikasi: string;
  catatan_ppl: string | null;
  verified_at: Date | string | null;
  created_at: Date | string;
  luas_terpakai_ha?: string;
}

function mapLahan(row: LahanJoinRow) {
  const luasHa = toNumber(row.luas_ha);
  const luasTerpakaiHa = toNumber(row.luas_terpakai_ha, 0);
  return {
    id: row.id,
    userId: row.user_id,
    kecamatanId: row.kecamatan_id,
    kecamatan: row.kecamatan_nama,
    namaPetak: row.nama_petak,
    desaBlok: row.desa_blok,
    luasHa,
    luasTerpakaiHa,
    sisaLuasHa: Number(Math.max(0, luasHa - luasTerpakaiHa).toFixed(2)),
    komoditasAktif: row.komoditas_aktif,
    latitude: row.latitude !== null ? toNumber(row.latitude) : null,
    longitude: row.longitude !== null ? toNumber(row.longitude) : null,
    statusVerifikasi: row.status_verifikasi,
    catatanPpl: row.catatan_ppl,
    verifiedAt: row.verified_at,
    createdAt: row.created_at,
  };
}

export async function listLahanPetani(userId: string) {
  const result = await query<LahanJoinRow>(
    `SELECT l.*, k.nama AS kecamatan_nama,
            COALESCE((
              SELECT SUM(rt.luas_tanam_ha)
              FROM rencana_tanam rt
              WHERE rt.lahan_id = l.id AND rt.status IN ('terjadwal', 'aktif')
            ), 0) AS luas_terpakai_ha
     FROM lahan l
     JOIN kecamatan k ON k.id = l.kecamatan_id
     WHERE l.user_id = $1
     ORDER BY l.created_at DESC`,
    [userId]
  );

  return result.rows.map(mapLahan);
}

export async function getLahanById(lahanId: string, userId: string) {
  const result = await query<LahanJoinRow>(
    `SELECT l.*, k.nama AS kecamatan_nama,
            COALESCE((
              SELECT SUM(rt.luas_tanam_ha)
              FROM rencana_tanam rt
              WHERE rt.lahan_id = l.id AND rt.status IN ('terjadwal', 'aktif')
            ), 0) AS luas_terpakai_ha
     FROM lahan l
     JOIN kecamatan k ON k.id = l.kecamatan_id
     WHERE l.id = $1 AND l.user_id = $2`,
    [lahanId, userId]
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "LAHAN_NOT_FOUND", "Petak lahan tidak ditemukan.");
  }

  return mapLahan(row);
}

export async function createLahan(userId: string, input: CreateLahanBody) {
  const kec = await query<{ id: string; nama: string }>(
    "SELECT id, nama FROM kecamatan WHERE id = $1",
    [input.kecamatanId]
  );
  const kecamatan = kec.rows[0];
  if (!kecamatan) {
    throw new AppError(400, "KECAMATAN_NOT_FOUND", "Kecamatan tidak ditemukan.");
  }

  const inserted = await query<LahanJoinRow>(
    `INSERT INTO lahan (
       user_id, kecamatan_id, nama_petak, desa_blok, luas_ha,
       komoditas_aktif, latitude, longitude, status_verifikasi
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'menunggu')
     RETURNING *, $9::text AS kecamatan_nama, 0::numeric AS luas_terpakai_ha`,
    [
      userId,
      kecamatan.id,
      input.namaPetak,
      input.desaBlok,
      input.luasHa,
      input.komoditasAktif,
      input.latitude ?? null,
      input.longitude ?? null,
      kecamatan.nama,
    ]
  );

  const created = inserted.rows[0];
  if (!created) {
    throw new Error("Gagal menambahkan petak lahan.");
  }

  void notifyAllPemantauSafe({
    kategori: "verifikasi",
    badge: "Lahan Baru",
    badgeTone: "waspada",
    judul: `Lahan Baru Menunggu Verifikasi (${kecamatan.nama})`,
    deskripsi: `Petak "${input.namaPetak}" seluas ${input.luasHa.toFixed(2)} ha (${input.komoditasAktif}) membutuhkan pengecekan PPL.`,
    primaryLabel: "Buka Verifikasi",
    primaryHref: "/dasbor/pemantau/verifikasi",
  });

  return mapLahan(created);
}

export async function updateLahan(
  lahanId: string,
  userId: string,
  input: UpdateLahanBody
) {
  if (input.kecamatanId) {
    const kec = await query<{ id: string }>(
      "SELECT id FROM kecamatan WHERE id = $1",
      [input.kecamatanId]
    );
    if (kec.rowCount === 0) {
      throw new AppError(400, "KECAMATAN_NOT_FOUND", "Kecamatan tidak ditemukan.");
    }
  }

  const updated = await query<{ id: string }>(
    `UPDATE lahan
     SET nama_petak = COALESCE($1, nama_petak),
         kecamatan_id = COALESCE($2, kecamatan_id),
         desa_blok = COALESCE($3, desa_blok),
         luas_ha = COALESCE($4, luas_ha),
         komoditas_aktif = COALESCE($5, komoditas_aktif),
         latitude = COALESCE($6, latitude),
         longitude = COALESCE($7, longitude)
     WHERE id = $8 AND user_id = $9
     RETURNING id`,
    [
      input.namaPetak ?? null,
      input.kecamatanId ?? null,
      input.desaBlok ?? null,
      input.luasHa ?? null,
      input.komoditasAktif ?? null,
      input.latitude ?? null,
      input.longitude ?? null,
      lahanId,
      userId,
    ]
  );

  if (updated.rowCount === 0) {
    throw new AppError(404, "LAHAN_NOT_FOUND", "Petak lahan tidak ditemukan.");
  }

  return getLahanById(lahanId, userId);
}

export async function deleteLahan(lahanId: string, userId: string) {
  return withTransaction(async (client) => {
    const activePlans = await client.query<{ total: string }>(
      `SELECT COUNT(*) AS total
       FROM rencana_tanam
       WHERE lahan_id = $1 AND user_id = $2 AND status IN ('terjadwal', 'aktif')`,
      [lahanId, userId]
    );

    if (Number(activePlans.rows[0]?.total ?? 0) > 0) {
      throw new AppError(
        409,
        "LAHAN_HAS_ACTIVE_PLAN",
        "Petak lahan tidak dapat dihapus karena masih memiliki rencana tanam aktif."
      );
    }

    const deleted = await client.query(
      "DELETE FROM lahan WHERE id = $1 AND user_id = $2 RETURNING id",
      [lahanId, userId]
    );

    if (deleted.rowCount === 0) {
      throw new AppError(404, "LAHAN_NOT_FOUND", "Petak lahan tidak ditemukan.");
    }

    return { deleted: true, id: lahanId };
  });
}
