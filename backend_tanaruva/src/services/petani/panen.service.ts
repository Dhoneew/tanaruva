import { query, withTransaction } from "../../config/db";
import type { AuthenticatedUser } from "../../types/express";
import { AppError } from "../../utils/errors";
import { toNumber } from "../../utils/response";
import type {
  CreatePanenBody,
  ListPanenQuery,
  ResponTawaranBody,
  UpdatePanenBody,
} from "../../validators/petani.validator";
import { createNotificationSafe } from "../notification.service";

interface PanenJoinRow {
  id: string;
  user_id: string;
  petani_nama: string;
  petani_organisasi: string;
  rencana_tanam_id: string | null;
  kecamatan_id: string;
  kecamatan_nama: string;
  komoditas_id: string;
  komoditas_nama: string;
  grade: string;
  estimasi_stok_ton: string;
  volume_ton: string;
  volume_terserap_ton: string;
  harga_per_kg: number;
  tanggal_panen: Date | string;
  status: string;
  catatan: string;
  created_at: Date | string;
}

function mapPanen(row: PanenJoinRow) {
  const volumeTon = toNumber(row.volume_ton);
  const volumeTerserapTon = toNumber(row.volume_terserap_ton);
  return {
    id: row.id,
    userId: row.user_id,
    petaniNama: row.petani_nama,
    petaniOrganisasi: row.petani_organisasi,
    rencanaTanamId: row.rencana_tanam_id,
    kecamatanId: row.kecamatan_id,
    kecamatan: row.kecamatan_nama,
    komoditasId: row.komoditas_id,
    komoditas: row.komoditas_nama,
    grade: row.grade,
    estimasiStokTon: toNumber(row.estimasi_stok_ton),
    volumeTon,
    volumeTerserapTon,
    sisaStokTon: Number(Math.max(0, volumeTon - volumeTerserapTon).toFixed(2)),
    hargaPerKg: row.harga_per_kg,
    tanggalPanen: row.tanggal_panen,
    status: row.status,
    catatan: row.catatan,
    createdAt: row.created_at,
  };
}

export async function listPanen(currentUser: AuthenticatedUser, filters: ListPanenQuery) {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (currentUser.role === "petani") {
    params.push(currentUser.id);
    conditions.push(`p.user_id = $${params.length}`);
  } else {
    conditions.push(`p.status IN ('tersedia', 'sebagian_terserap')`);
  }

  if (filters.kecamatanId) {
    params.push(filters.kecamatanId);
    conditions.push(`p.kecamatan_id = $${params.length}`);
  }
  if (filters.komoditasId) {
    params.push(filters.komoditasId);
    conditions.push(`p.komoditas_id = $${params.length}`);
  }
  if (filters.grade) {
    params.push(filters.grade);
    conditions.push(`p.grade = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`p.status = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await query<PanenJoinRow>(
    `SELECT p.*, u.nama_lengkap AS petani_nama, u.organisasi AS petani_organisasi,
            kec.nama AS kecamatan_nama, kom.nama AS komoditas_nama
     FROM panen p
     JOIN users u ON u.id = p.user_id
     JOIN kecamatan kec ON kec.id = p.kecamatan_id
     JOIN komoditas kom ON kom.id = p.komoditas_id
     ${whereClause}
     ORDER BY p.tanggal_panen ASC, p.created_at DESC`,
    params
  );

  return result.rows.map(mapPanen);
}

export async function getPanenById(panenId: string, currentUser: AuthenticatedUser) {
  const result = await query<PanenJoinRow>(
    `SELECT p.*, u.nama_lengkap AS petani_nama, u.organisasi AS petani_organisasi,
            kec.nama AS kecamatan_nama, kom.nama AS komoditas_nama
     FROM panen p
     JOIN users u ON u.id = p.user_id
     JOIN kecamatan kec ON kec.id = p.kecamatan_id
     JOIN komoditas kom ON kom.id = p.komoditas_id
     WHERE p.id = $1`,
    [panenId]
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "PANEN_NOT_FOUND", "Data penawaran panen tidak ditemukan.");
  }

  if (currentUser.role === "petani" && row.user_id !== currentUser.id) {
    throw new AppError(404, "PANEN_NOT_FOUND", "Data penawaran panen tidak ditemukan.");
  }

  return mapPanen(row);
}

export async function createPanen(userId: string, input: CreatePanenBody) {
  const inserted = await query<{ id: string }>(
    `INSERT INTO panen (
       user_id, rencana_tanam_id, kecamatan_id, komoditas_id, grade,
       estimasi_stok_ton, volume_ton, harga_per_kg, tanggal_panen, status, catatan
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'tersedia', $10)
     RETURNING id`,
    [
      userId,
      input.rencanaTanamId ?? null,
      input.kecamatanId,
      input.komoditasId,
      input.grade,
      input.estimasiStokTon,
      input.volumeTon,
      input.hargaPerKg,
      input.tanggalPanen,
      input.catatan ?? "",
    ]
  );

  const newId = inserted.rows[0]?.id;
  if (!newId) {
    throw new Error("Gagal menyimpan penawaran panen.");
  }

  return getPanenById(newId, {
    id: userId,
    email: "",
    role: "petani",
    namaLengkap: "",
  });
}

export async function updatePanen(
  panenId: string,
  userId: string,
  input: UpdatePanenBody
) {
  const existing = await query<{ estimasi_stok_ton: string; volume_terserap_ton: string }>(
    "SELECT estimasi_stok_ton, volume_terserap_ton FROM panen WHERE id = $1 AND user_id = $2",
    [panenId, userId]
  );

  const row = existing.rows[0];
  if (!row) {
    throw new AppError(404, "PANEN_NOT_FOUND", "Penawaran panen tidak ditemukan.");
  }

  if (input.volumeTon !== undefined) {
    if (input.volumeTon > toNumber(row.estimasi_stok_ton)) {
      throw new AppError(
        400,
        "VOLUME_EXCEEDS_STOCK",
        "Volume penawaran tidak boleh melebihi estimasi stok tersedia."
      );
    }
    if (input.volumeTon < toNumber(row.volume_terserap_ton)) {
      throw new AppError(
        400,
        "VOLUME_BELOW_ABSORBED",
        "Volume penawaran tidak boleh lebih kecil dari volume yang sudah terserap mitra."
      );
    }
  }

  await query(
    `UPDATE panen
     SET grade = COALESCE($1, grade),
         volume_ton = COALESCE($2, volume_ton),
         harga_per_kg = COALESCE($3, harga_per_kg),
         tanggal_panen = COALESCE($4, tanggal_panen),
         status = COALESCE($5, status),
         catatan = COALESCE($6, catatan)
     WHERE id = $7 AND user_id = $8`,
    [
      input.grade ?? null,
      input.volumeTon ?? null,
      input.hargaPerKg ?? null,
      input.tanggalPanen ?? null,
      input.status ?? null,
      input.catatan ?? null,
      panenId,
      userId,
    ]
  );

  return getPanenById(panenId, {
    id: userId,
    email: "",
    role: "petani",
    namaLengkap: "",
  });
}

/**
 * Pembatalan penawaran panen (Overlay 19):
 * Dalam 1 transaksi PostgreSQL, menarik stok panen & otomatis menutup tawaran mitra berstatus 'menunggu'.
 */
export async function cancelPanenOffer(panenId: string, userId: string) {
  return withTransaction(async (client) => {
    const panenRes = await client.query<{ id: string; status: string }>(
      "SELECT id, status FROM panen WHERE id = $1 AND user_id = $2 FOR UPDATE",
      [panenId, userId]
    );

    const panen = panenRes.rows[0];
    if (!panen) {
      throw new AppError(404, "PANEN_NOT_FOUND", "Penawaran panen tidak ditemukan.");
    }

    const acceptedDeals = await client.query<{ total: string }>(
      "SELECT COUNT(*) AS total FROM penawaran_mitra WHERE panen_id = $1 AND status = 'diterima'",
      [panenId]
    );

    if (Number(acceptedDeals.rows[0]?.total ?? 0) > 0) {
      throw new AppError(
        409,
        "PANEN_HAS_ACCEPTED_DEAL",
        "Penawaran panen tidak dapat dibatalkan karena masih ada kesepakatan mitra yang sudah diterima."
      );
    }

    await client.query(
      "UPDATE panen SET status = 'dibatalkan' WHERE id = $1 AND user_id = $2",
      [panenId, userId]
    );

    const closedBids = await client.query(
      `UPDATE penawaran_mitra
       SET status = 'dibatalkan',
           alasan_pembatalan = 'perubahan_volume_lapangan',
           penjelasan_pembatalan = 'Penawaran panen ditarik oleh petani sebelum kesepakatan disetujui.',
           dibatalkan_oleh = $1
       WHERE panen_id = $2 AND status = 'menunggu'`,
      [userId, panenId]
    );

    return {
      panenId,
      status: "dibatalkan",
      tawaranTertutupOtomatis: closedBids.rowCount ?? 0,
    };
  });
}

/**
 * Petani merespons tawaran masuk dari Mitra Serap (Terima / Tolak) dalam transaksi atomik.
 */
export async function respondToMitraOffer(
  tawaranId: string,
  petaniId: string,
  input: ResponTawaranBody
) {
  const outcome = await withTransaction(async (client) => {
    const dealRes = await client.query<{
      id: string;
      panen_id: string;
      mitra_id: string;
      volume_tawaran_ton: string;
      status: string;
    }>(
      `SELECT id, panen_id, mitra_id, volume_tawaran_ton, status
       FROM penawaran_mitra
       WHERE id = $1 AND petani_id = $2
       FOR UPDATE`,
      [tawaranId, petaniId]
    );

    const deal = dealRes.rows[0];
    if (!deal) {
      throw new AppError(404, "TAWARAN_NOT_FOUND", "Tawaran mitra tidak ditemukan.");
    }

    if (deal.status !== "menunggu") {
      throw new AppError(
        409,
        "TAWARAN_ALREADY_PROCESSED",
        `Tawaran ini sudah berstatus "${deal.status}" dan tidak dapat diproses ulang.`
      );
    }

    if (input.keputusan === "tolak") {
      await client.query(
        "UPDATE penawaran_mitra SET status = 'ditolak' WHERE id = $1",
        [tawaranId]
      );
      return {
        tawaranId,
        status: "ditolak" as const,
        mitraId: deal.mitra_id,
        volumeTon: toNumber(deal.volume_tawaran_ton),
      };
    }

    const panenRes = await client.query<{
      volume_ton: string;
      volume_terserap_ton: string;
      status: string;
    }>("SELECT volume_ton, volume_terserap_ton, status FROM panen WHERE id = $1 FOR UPDATE", [
      deal.panen_id,
    ]);

    const panen = panenRes.rows[0];
    if (!panen || panen.status === "dibatalkan" || panen.status === "habis") {
      throw new AppError(
        409,
        "PANEN_UNAVAILABLE",
        "Stok panen tidak lagi tersedia untuk menerima tawaran ini."
      );
    }

    const volumeTawaran = toNumber(deal.volume_tawaran_ton);
    const volumeTotal = toNumber(panen.volume_ton);
    const volumeTerserapBaru = Number(
      (toNumber(panen.volume_terserap_ton) + volumeTawaran).toFixed(2)
    );

    if (volumeTerserapBaru > volumeTotal) {
      throw new AppError(
        409,
        "INSUFFICIENT_PANEN_STOCK",
        `Sisa stok panen (${(volumeTotal - toNumber(panen.volume_terserap_ton)).toFixed(2)} ton) tidak mencukupi untuk volume tawaran (${volumeTawaran} ton).`
      );
    }

    const nextPanenStatus =
      volumeTerserapBaru >= volumeTotal ? "habis" : "sebagian_terserap";

    await client.query(
      "UPDATE panen SET volume_terserap_ton = $1, status = $2 WHERE id = $3",
      [volumeTerserapBaru, nextPanenStatus, deal.panen_id]
    );

    await client.query(
      "UPDATE penawaran_mitra SET status = 'diterima' WHERE id = $1",
      [tawaranId]
    );

    return {
      tawaranId,
      status: "diterima" as const,
      panenStatus: nextPanenStatus,
      volumeTerserapTon: volumeTerserapBaru,
      mitraId: deal.mitra_id,
      volumeTon: volumeTawaran,
    };
  });

  void createNotificationSafe({
    userId: outcome.mitraId,
    kategori: "kuota_panen",
    badge: outcome.status === "diterima" ? "Tawaran Diterima" : "Tawaran Ditolak",
    badgeTone: outcome.status === "diterima" ? "aman" : "netral",
    judul:
      outcome.status === "diterima"
        ? `Tawaran ${outcome.volumeTon} ton Diterima Petani`
        : `Tawaran ${outcome.volumeTon} ton Ditolak Petani`,
    deskripsi:
      outcome.status === "diterima"
        ? "Petani menyetujui penawaran Anda. Lanjutkan koordinasi jadwal jemput di menu Kesepakatan."
        : "Petani menolak penawaran tersebut. Anda dapat meninjau lot panen lain yang tersedia.",
    primaryLabel: "Cek Kesepakatan",
    primaryHref: "/dasbor/mitra/kesepakatan",
  });

  return outcome;
}

/**
 * Daftar tawaran pembelian masuk dari Mitra Serap untuk panen milik Petani aktif.
 */
export async function listTawaranMasukPetani(petaniId: string) {
  const result = await query<{
    id: string;
    panen_id: string;
    mitra_id: string;
    mitra_nama: string;
    mitra_organisasi: string;
    mitra_whatsapp: string;
    komoditas_nama: string;
    kecamatan_nama: string;
    grade: string;
    tanggal_panen: Date | string;
    volume_tawaran_ton: string;
    harga_tawaran_per_kg: number;
    catatan_pengiriman: string;
    status: string;
    created_at: Date | string;
  }>(
    `SELECT pm.id, pm.panen_id, pm.mitra_id,
            um.nama_lengkap AS mitra_nama,
            um.organisasi AS mitra_organisasi,
            um.whatsapp AS mitra_whatsapp,
            kom.nama AS komoditas_nama,
            kec.nama AS kecamatan_nama,
            p.grade,
            p.tanggal_panen,
            pm.volume_tawaran_ton,
            pm.harga_tawaran_per_kg,
            pm.catatan_pengiriman,
            pm.status,
            pm.created_at
     FROM penawaran_mitra pm
     JOIN panen p ON p.id = pm.panen_id
     JOIN users um ON um.id = pm.mitra_id
     JOIN komoditas kom ON kom.id = p.komoditas_id
     JOIN kecamatan kec ON kec.id = p.kecamatan_id
     WHERE pm.petani_id = $1
     ORDER BY CASE WHEN pm.status = 'menunggu' THEN 0 ELSE 1 END, pm.created_at DESC`,
    [petaniId]
  );

  return result.rows.map((r) => ({
    id: r.id,
    panenId: r.panen_id,
    mitraId: r.mitra_id,
    mitraNama: r.mitra_nama,
    mitraOrganisasi: r.mitra_organisasi,
    mitraWhatsapp: r.mitra_whatsapp,
    komoditas: r.komoditas_nama,
    kecamatan: r.kecamatan_nama,
    grade: r.grade,
    tanggalPanen: r.tanggal_panen,
    volumeTawaranTon: toNumber(r.volume_tawaran_ton),
    hargaTawaranPerKg: r.harga_tawaran_per_kg,
    catatanPengiriman: r.catatan_pengiriman,
    status: r.status,
    createdAt: r.created_at,
  }));
}
