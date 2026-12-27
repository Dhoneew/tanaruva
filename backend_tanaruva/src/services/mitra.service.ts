import { query, withTransaction } from "../config/db";
import { AppError } from "../utils/errors";
import { toNumber } from "../utils/response";
import type {
  BatalKesepakatanBody,
  CreateKebutuhanBody,
  CreateKesepakatanBody,
  UpdateKebutuhanBody,
} from "../validators/mitra.validator";
import { createNotificationSafe } from "./notification.service";

interface KebutuhanJoinRow {
  id: string;
  mitra_id: string;
  komoditas_id: string;
  komoditas_nama: string;
  kecamatan_prioritas_id: string | null;
  wilayah_prioritas: string;
  grade: string;
  volume_ton: string;
  harga_target_per_kg: number;
  periode_kirim: string;
  status: string;
  catatan: string;
  created_at: Date | string;
}

interface KesepakatanJoinRow {
  id: string;
  panen_id: string;
  mitra_id: string;
  mitra_nama: string;
  petani_id: string;
  petani_nama: string;
  kecamatan_nama: string;
  komoditas_nama: string;
  grade: string;
  tanggal_panen: Date | string;
  volume_tawaran_ton: string;
  harga_tawaran_per_kg: number;
  catatan_pengiriman: string;
  status: string;
  alasan_pembatalan: string | null;
  penjelasan_pembatalan: string | null;
  created_at: Date | string;
}

function mapKebutuhan(row: KebutuhanJoinRow) {
  return {
    id: row.id,
    mitraId: row.mitra_id,
    komoditasId: row.komoditas_id,
    komoditas: row.komoditas_nama,
    kecamatanPrioritasId: row.kecamatan_prioritas_id,
    wilayahPrioritas: row.wilayah_prioritas,
    grade: row.grade,
    volumeTon: toNumber(row.volume_ton),
    hargaTargetPerKg: row.harga_target_per_kg,
    periodeKirim: row.periode_kirim,
    status: row.status,
    catatan: row.catatan,
    createdAt: row.created_at,
  };
}

function mapKesepakatan(row: KesepakatanJoinRow) {
  return {
    id: row.id,
    panenId: row.panen_id,
    mitraId: row.mitra_id,
    mitraNama: row.mitra_nama,
    petaniId: row.petani_id,
    petaniNama: row.petani_nama,
    kecamatan: row.kecamatan_nama,
    komoditas: row.komoditas_nama,
    grade: row.grade,
    tanggalPanen: row.tanggal_panen,
    volumeTawaranTon: toNumber(row.volume_tawaran_ton),
    hargaTawaranPerKg: row.harga_tawaran_per_kg,
    catatanPengiriman: row.catatan_pengiriman,
    status: row.status,
    alasanPembatalan: row.alasan_pembatalan,
    penjelasanPembatalan: row.penjelasan_pembatalan,
    createdAt: row.created_at,
  };
}

export async function getRingkasanMitra(mitraId: string) {
  const [kebutuhanRes, panenRes, dealsRes, compRes, monthlyRes] = await Promise.all([
    query<{ total_ton: string; jumlah: string }>(
      `SELECT COALESCE(SUM(volume_ton), 0) AS total_ton, COUNT(*) AS jumlah
       FROM kebutuhan_serap
       WHERE mitra_id = $1 AND status = 'aktif'`,
      [mitraId]
    ),
    query<{ total_lot: string }>(
      `SELECT COUNT(*) AS total_lot
       FROM panen
       WHERE status IN ('tersedia', 'sebagian_terserap')`
    ),
    query<{
      diterima: string;
      menunggu: string;
      selesai_ton: string;
    }>(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'diterima') AS diterima,
         COUNT(*) FILTER (WHERE status = 'menunggu') AS menunggu,
         COALESCE(SUM(volume_tawaran_ton) FILTER (WHERE status IN ('diterima', 'selesai')), 0) AS selesai_ton
       FROM penawaran_mitra
       WHERE mitra_id = $1`,
      [mitraId]
    ),
    query<{ komoditas_nama: string; total_ton: string }>(
      `SELECT kom.nama AS komoditas_nama, COALESCE(SUM(ks.volume_ton), 0) AS total_ton
       FROM kebutuhan_serap ks
       JOIN komoditas kom ON kom.id = ks.komoditas_id
       WHERE ks.mitra_id = $1 AND ks.status = 'aktif'
       GROUP BY kom.nama
       ORDER BY total_ton DESC
       LIMIT 4`,
      [mitraId]
    ),
    query<{ bulan: number; total_ton: string }>(
      `SELECT EXTRACT(MONTH FROM p.tanggal_panen)::int AS bulan,
              COALESCE(SUM(pm.volume_tawaran_ton), 0) AS total_ton
       FROM penawaran_mitra pm
       JOIN panen p ON p.id = pm.panen_id
       WHERE pm.mitra_id = $1 AND pm.status IN ('diterima', 'selesai', 'menunggu')
       GROUP BY bulan`,
      [mitraId]
    ),
  ]);

  const kebutuhanAktifTon = toNumber(kebutuhanRes.rows[0]?.total_ton);
  const realisasiTon = toNumber(dealsRes.rows[0]?.selesai_ton);
  const palette = ["#1E4D16", "#BFD931", "#FFD62F", "#4B5E46"];

  const komposisiKebutuhan = compRes.rows.map((row, idx) => {
    const ton = toNumber(row.total_ton);
    return {
      label: row.komoditas_nama,
      ton,
      pct: kebutuhanAktifTon > 0 ? Math.round((ton / kebutuhanAktifTon) * 100) : 0,
      color: palette[idx % palette.length]!,
    };
  });

  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const monthlyMap = new Map<number, number>();
  for (const r of monthlyRes.rows) {
    monthlyMap.set(r.bulan, toNumber(r.total_ton));
  }
  const rawBars = months.map((month, idx) => ({
    month,
    ton: monthlyMap.get(idx + 1) ?? 0,
    isForecast: idx >= 10,
  }));
  const maxMonthTon = Math.max(1, ...rawBars.map((b) => b.ton));
  const peak = rawBars.reduce((best, cur) => (cur.ton > best.ton ? cur : best), rawBars[0]!);

  const indeksPemenuhan =
    kebutuhanAktifTon > 0
      ? Math.min(100, Math.round((realisasiTon / kebutuhanAktifTon) * 100))
      : 0;

  return {
    kebutuhanPratanamAktifTon: kebutuhanAktifTon,
    jumlahKebutuhanAktif: Number(kebutuhanRes.rows[0]?.jumlah ?? 0),
    penawaranSiapSerapLot: Number(panenRes.rows[0]?.total_lot ?? 0),
    kesepakatanDiterimaAktif: Number(dealsRes.rows[0]?.diterima ?? 0),
    tawaranMenungguRespon: Number(dealsRes.rows[0]?.menunggu ?? 0),
    totalVolumeKesepakatanTon: realisasiTon,
    indeksPemenuhan,
    komposisiKebutuhan,
    serapanBulanan: {
      totalTon: Number(rawBars.reduce((s, b) => s + b.ton, 0).toFixed(1)),
      rataBulananTon: Number((rawBars.reduce((s, b) => s + b.ton, 0) / 12).toFixed(1)),
      highlightMonth: peak.month,
      highlightTon: peak.ton,
      bars: rawBars.map((b) => ({
        month: b.month,
        pct: b.ton > 0 ? Math.max(12, Math.round((b.ton / maxMonthTon) * 88)) : 6,
        isHighlight: b.ton > 0 && b.month === peak.month,
        isForecast: b.isForecast,
      })),
    },
  };
}

export async function listKebutuhanSerap(mitraId: string) {
  const result = await query<KebutuhanJoinRow>(
    `SELECT ks.*, kom.nama AS komoditas_nama
     FROM kebutuhan_serap ks
     JOIN komoditas kom ON kom.id = ks.komoditas_id
     WHERE ks.mitra_id = $1
     ORDER BY ks.created_at DESC`,
    [mitraId]
  );

  return result.rows.map(mapKebutuhan);
}

async function assertMitraVerified(mitraId: string): Promise<void> {
  const res = await query<{ status_verifikasi: string }>(
    "SELECT status_verifikasi FROM users WHERE id = $1 AND role = 'mitra_serap' AND is_active = TRUE",
    [mitraId]
  );
  const status = res.rows[0]?.status_verifikasi;
  if (status !== "Terverifikasi") {
    throw new AppError(
      403,
      "MITRA_NOT_VERIFIED",
      "Akun Mitra Serap Anda sedang menunggu verifikasi DTPHP Kabupaten Malang. Anda dapat memantau panen terlebih dahulu, dan transaksi akan aktif otomatis setelah disetujui Pemantau."
    );
  }
}

export async function createKebutuhanSerap(mitraId: string, input: CreateKebutuhanBody) {
  await assertMitraVerified(mitraId);
  const kom = await query<{ id: string; nama: string }>(
    "SELECT id, nama FROM komoditas WHERE id = $1",
    [input.komoditasId]
  );
  const komoditas = kom.rows[0];
  if (!komoditas) {
    throw new AppError(400, "KOMODITAS_NOT_FOUND", "Komoditas tidak ditemukan.");
  }

  const inserted = await query<KebutuhanJoinRow>(
    `INSERT INTO kebutuhan_serap (
       mitra_id, komoditas_id, kecamatan_prioritas_id, wilayah_prioritas,
       grade, volume_ton, harga_target_per_kg, periode_kirim, status, catatan
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'aktif', $9)
     RETURNING *, $10::text AS komoditas_nama`,
    [
      mitraId,
      komoditas.id,
      input.kecamatanPrioritasId ?? null,
      input.wilayahPrioritas,
      input.grade,
      input.volumeTon,
      input.hargaTargetPerKg,
      input.periodeKirim,
      input.catatan ?? "",
      komoditas.nama,
    ]
  );

  const row = inserted.rows[0];
  if (!row) {
    throw new Error("Gagal menyimpan kebutuhan pratanam.");
  }

  return mapKebutuhan(row);
}

export async function updateKebutuhanSerap(
  id: string,
  mitraId: string,
  input: UpdateKebutuhanBody
) {
  await assertMitraVerified(mitraId);
  const updated = await query<{ id: string }>(
    `UPDATE kebutuhan_serap
     SET komoditas_id = COALESCE($1, komoditas_id),
         kecamatan_prioritas_id = COALESCE($2, kecamatan_prioritas_id),
         wilayah_prioritas = COALESCE($3, wilayah_prioritas),
         grade = COALESCE($4, grade),
         volume_ton = COALESCE($5, volume_ton),
         harga_target_per_kg = COALESCE($6, harga_target_per_kg),
         periode_kirim = COALESCE($7, periode_kirim),
         status = COALESCE($8, status),
         catatan = COALESCE($9, catatan)
     WHERE id = $10 AND mitra_id = $11
     RETURNING id`,
    [
      input.komoditasId ?? null,
      input.kecamatanPrioritasId ?? null,
      input.wilayahPrioritas ?? null,
      input.grade ?? null,
      input.volumeTon ?? null,
      input.hargaTargetPerKg ?? null,
      input.periodeKirim ?? null,
      input.status ?? null,
      input.catatan ?? null,
      id,
      mitraId,
    ]
  );

  if (updated.rowCount === 0) {
    throw new AppError(404, "KEBUTUHAN_NOT_FOUND", "Data kebutuhan pratanam tidak ditemukan.");
  }

  const fetched = await query<KebutuhanJoinRow>(
    `SELECT ks.*, kom.nama AS komoditas_nama
     FROM kebutuhan_serap ks
     JOIN komoditas kom ON kom.id = ks.komoditas_id
     WHERE ks.id = $1 AND ks.mitra_id = $2`,
    [id, mitraId]
  );

  return mapKebutuhan(fetched.rows[0]!);
}

export async function deleteKebutuhanSerap(id: string, mitraId: string) {
  const deleted = await query(
    "DELETE FROM kebutuhan_serap WHERE id = $1 AND mitra_id = $2 RETURNING id",
    [id, mitraId]
  );

  if (deleted.rowCount === 0) {
    throw new AppError(404, "KEBUTUHAN_NOT_FOUND", "Data kebutuhan pratanam tidak ditemukan.");
  }

  return { deleted: true, id };
}

export async function listKesepakatanMitra(mitraId: string) {
  const result = await query<KesepakatanJoinRow>(
    `SELECT pm.*,
            um.nama_lengkap AS mitra_nama,
            up.nama_lengkap AS petani_nama,
            kec.nama AS kecamatan_nama,
            kom.nama AS komoditas_nama,
            p.grade,
            p.tanggal_panen
     FROM penawaran_mitra pm
     JOIN panen p ON p.id = pm.panen_id
     JOIN users um ON um.id = pm.mitra_id
     JOIN users up ON up.id = pm.petani_id
     JOIN kecamatan kec ON kec.id = p.kecamatan_id
     JOIN komoditas kom ON kom.id = p.komoditas_id
     WHERE pm.mitra_id = $1
     ORDER BY pm.created_at DESC`,
    [mitraId]
  );

  return result.rows.map(mapKesepakatan);
}

/**
 * Mengajukan tawaran pembelian ke lot panen petani (dalam transaksi atomik,
 * validasi volume <= sisa stok tersedia).
 */
export async function createKesepakatanMitra(
  mitraId: string,
  input: CreateKesepakatanBody
) {
  await assertMitraVerified(mitraId);
  const newId = await withTransaction(async (client) => {
    const panenRes = await client.query<{
      id: string;
      user_id: string;
      volume_ton: string;
      volume_terserap_ton: string;
      status: string;
    }>(
      `SELECT id, user_id, volume_ton, volume_terserap_ton, status
       FROM panen
       WHERE id = $1
       FOR UPDATE`,
      [input.panenId]
    );

    const panen = panenRes.rows[0];
    if (!panen) {
      throw new AppError(404, "PANEN_NOT_FOUND", "Penawaran panen tidak ditemukan.");
    }

    if (panen.status !== "tersedia" && panen.status !== "sebagian_terserap") {
      throw new AppError(
        409,
        "PANEN_UNAVAILABLE",
        "Penawaran panen ini sudah habis atau dibatalkan."
      );
    }

    const sisaStok = Number(
      (toNumber(panen.volume_ton) - toNumber(panen.volume_terserap_ton)).toFixed(2)
    );
    if (input.volumeTawaranTon > sisaStok) {
      throw new AppError(
        400,
        "VOLUME_EXCEEDS_AVAILABLE_STOCK",
        `Volume tawaran (${input.volumeTawaranTon} ton) melebihi sisa stok tersedia (${sisaStok} ton).`,
        { sisaStokTon: sisaStok }
      );
    }

    const inserted = await client.query<{ id: string }>(
      `INSERT INTO penawaran_mitra (
         panen_id, mitra_id, petani_id, volume_tawaran_ton,
         harga_tawaran_per_kg, catatan_pengiriman, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, 'menunggu')
       RETURNING id`,
      [
        panen.id,
        mitraId,
        panen.user_id,
        input.volumeTawaranTon,
        input.hargaTawaranPerKg,
        input.catatanPengiriman ?? "",
      ]
    );

    const id = inserted.rows[0]?.id;
    if (!id) {
      throw new Error("Gagal mengirim tawaran pembelian.");
    }
    return id;
  });

  const detail = await query<KesepakatanJoinRow>(
    `SELECT pm.*,
            um.nama_lengkap AS mitra_nama,
            up.nama_lengkap AS petani_nama,
            kec.nama AS kecamatan_nama,
            kom.nama AS komoditas_nama,
            p.grade,
            p.tanggal_panen
     FROM penawaran_mitra pm
     JOIN panen p ON p.id = pm.panen_id
     JOIN users um ON um.id = pm.mitra_id
     JOIN users up ON up.id = pm.petani_id
     JOIN kecamatan kec ON kec.id = p.kecamatan_id
     JOIN komoditas kom ON kom.id = p.komoditas_id
     WHERE pm.id = $1`,
    [newId]
  );

  const created = mapKesepakatan(detail.rows[0]!);

  void createNotificationSafe({
    userId: created.petaniId,
    kategori: "kuota_panen",
    badge: "Tawaran Mitra",
    badgeTone: "waspada",
    judul: `Tawaran Baru dari ${created.mitraNama}`,
    deskripsi: `${created.mitraNama} menawar ${created.volumeTawaranTon} ton ${created.komoditas} Grade ${created.grade} seharga Rp${created.hargaTawaranPerKg.toLocaleString("id-ID")}/kg.`,
    primaryLabel: "Lihat Tawaran",
    primaryHref: "/dasbor/petani/kelola-panen",
  });

  return created;
}

/**
 * Pembatalan kesepakatan beralasan wajib (Overlay 10):
 * Jika kesepakatan sudah berstatus 'diterima', stok petani otomatis dipulihkan dalam transaksi!
 */
export async function cancelKesepakatanMitra(
  kesepakatanId: string,
  mitraId: string,
  input: BatalKesepakatanBody
) {
  const result = await withTransaction(async (client) => {
    const dealRes = await client.query<{
      id: string;
      panen_id: string;
      petani_id: string;
      volume_tawaran_ton: string;
      status: string;
    }>(
      `SELECT id, panen_id, petani_id, volume_tawaran_ton, status
       FROM penawaran_mitra
       WHERE id = $1 AND mitra_id = $2
       FOR UPDATE`,
      [kesepakatanId, mitraId]
    );

    const deal = dealRes.rows[0];
    if (!deal) {
      throw new AppError(404, "KESEPAKATAN_NOT_FOUND", "Kesepakatan tidak ditemukan.");
    }

    if (deal.status === "dibatalkan" || deal.status === "selesai") {
      throw new AppError(
        409,
        "KESEPAKATAN_CANNOT_CANCEL",
        `Kesepakatan berstatus "${deal.status}" tidak dapat dibatalkan.`
      );
    }

    await client.query(
      `UPDATE penawaran_mitra
       SET status = 'dibatalkan',
           alasan_pembatalan = $1,
           penjelasan_pembatalan = $2,
           dibatalkan_oleh = $3
       WHERE id = $4`,
      [input.alasan, input.penjelasanSingkat, mitraId, kesepakatanId]
    );

    let stokDipulihkanTon = 0;
    if (deal.status === "diterima") {
      stokDipulihkanTon = toNumber(deal.volume_tawaran_ton);
      const panenRes = await client.query<{
        volume_ton: string;
        volume_terserap_ton: string;
      }>(
        `UPDATE panen
         SET volume_terserap_ton = GREATEST(0, volume_terserap_ton - $1)
         WHERE id = $2
         RETURNING volume_ton, volume_terserap_ton`,
        [stokDipulihkanTon, deal.panen_id]
      );

      const updatedPanen = panenRes.rows[0];
      if (updatedPanen) {
        const terserap = toNumber(updatedPanen.volume_terserap_ton);
        const nextStatus = terserap <= 0 ? "tersedia" : "sebagian_terserap";
        await client.query("UPDATE panen SET status = $1 WHERE id = $2", [
          nextStatus,
          deal.panen_id,
        ]);
      }
    }

    return {
      id: kesepakatanId,
      petaniId: deal.petani_id,
      status: "dibatalkan",
      alasan: input.alasan,
      stokDipulihkanTon,
    };
  });

  void createNotificationSafe({
    userId: result.petaniId,
    kategori: "kuota_panen",
    badge: "Pembatalan",
    badgeTone: "penuh",
    judul: "Kesepakatan Dibatalkan oleh Mitra",
    deskripsi:
      result.stokDipulihkanTon > 0
        ? `Mitra membatalkan kesepakatan dengan alasan terstruktur. Stok panen ${result.stokDipulihkanTon} ton telah otomatis dipulihkan.`
        : "Mitra membatalkan tawaran pembelian yang belum diproses.",
    primaryLabel: "Cek Kelola Panen",
    primaryHref: "/dasbor/petani/kelola-panen",
  });

  return {
    id: result.id,
    status: result.status,
    alasan: result.alasan,
    stokDipulihkanTon: result.stokDipulihkanTon,
  };
}

export async function completeKesepakatanMitra(kesepakatanId: string, mitraId: string) {
  const result = await query<{ id: string; petani_id: string; volume_tawaran_ton: string }>(
    `UPDATE penawaran_mitra
     SET status = 'selesai'
     WHERE id = $1 AND mitra_id = $2 AND status = 'diterima'
     RETURNING id, petani_id, volume_tawaran_ton`,
    [kesepakatanId, mitraId]
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(
      404,
      "KESEPAKATAN_NOT_FOUND",
      "Kesepakatan berstatus Diterima tidak ditemukan untuk diselesaikan."
    );
  }

  void createNotificationSafe({
    userId: row.petani_id,
    kategori: "lainnya",
    badge: "Selesai",
    badgeTone: "aman",
    judul: "Serah Terima Panen Selesai",
    deskripsi: `Mitra Serap telah menandai serah terima ${toNumber(row.volume_tawaran_ton)} ton sebagai selesai.`,
    primaryLabel: "Buka Kelola Panen",
    primaryHref: "/dasbor/petani/kelola-panen",
  });

  return { id: kesepakatanId, status: "selesai" };
}
