import { query, withTransaction } from "../../config/db";
import { AppError } from "../../utils/errors";
import { toNumber } from "../../utils/response";
import type { KeputusanVerifikasiBody } from "../../validators/pemantau.validator";
import { createNotificationSafe } from "../notification.service";

export type VerifikasiTipe = "lahan" | "rencana-tanam" | "laporan-hama" | "mitra";

export async function listAntreanVerifikasi() {
  const [lahanRes, rencanaRes, hamaRes, mitraRes] = await Promise.all([
    query<{
      id: string;
      nama_petak: string;
      desa_blok: string;
      luas_ha: string;
      komoditas_aktif: string;
      status_verifikasi: string;
      catatan_ppl: string | null;
      petani_nama: string;
      kecamatan_nama: string;
      created_at: Date | string;
    }>(`
      SELECT l.id, l.nama_petak, l.desa_blok, l.luas_ha, l.komoditas_aktif,
             l.status_verifikasi, l.catatan_ppl, u.nama_lengkap AS petani_nama,
             k.nama AS kecamatan_nama, l.created_at
      FROM lahan l
      JOIN users u ON u.id = l.user_id
      JOIN kecamatan k ON k.id = l.kecamatan_id
      ORDER BY CASE WHEN l.status_verifikasi = 'menunggu' THEN 0 ELSE 1 END, l.created_at DESC
    `),
    query<{
      id: string;
      luas_tanam_ha: string;
      tanggal_tanam: Date | string;
      estimasi_panen_tanggal: Date | string;
      status_verifikasi: string;
      catatan_ppl: string | null;
      petani_nama: string;
      nama_petak: string;
      kecamatan_nama: string;
      komoditas_nama: string;
      created_at: Date | string;
    }>(`
      SELECT rt.id, rt.luas_tanam_ha, rt.tanggal_tanam, rt.estimasi_panen_tanggal,
             rt.status_verifikasi, rt.catatan_ppl, u.nama_lengkap AS petani_nama,
             l.nama_petak, kec.nama AS kecamatan_nama, kom.nama AS komoditas_nama,
             rt.created_at
      FROM rencana_tanam rt
      JOIN users u ON u.id = rt.user_id
      JOIN lahan l ON l.id = rt.lahan_id
      JOIN kecamatan kec ON kec.id = rt.kecamatan_id
      JOIN komoditas kom ON kom.id = rt.komoditas_id
      ORDER BY CASE WHEN rt.status_verifikasi = 'menunggu' THEN 0 ELSE 1 END, rt.created_at DESC
    `),
    query<{
      id: string;
      komoditas: string;
      diagnosis: string;
      tingkat_keyakinan: string;
      foto_url: string;
      catatan_petani: string;
      status_verifikasi: string;
      catatan_ppl: string | null;
      petani_nama: string;
      kecamatan_nama: string;
      created_at: Date | string;
    }>(`
      SELECT lh.id, lh.komoditas, lh.diagnosis, lh.tingkat_keyakinan, lh.foto_url,
             lh.catatan_petani, lh.status_verifikasi, lh.catatan_ppl,
             u.nama_lengkap AS petani_nama, k.nama AS kecamatan_nama, lh.created_at
      FROM laporan_hama lh
      JOIN users u ON u.id = lh.user_id
      JOIN kecamatan k ON k.id = lh.kecamatan_id
      ORDER BY CASE WHEN lh.status_verifikasi = 'menunggu' THEN 0 ELSE 1 END, lh.created_at DESC
    `),
    query<{
      id: string;
      nama_lengkap: string;
      organisasi: string;
      wilayah: string;
      whatsapp: string;
      email: string;
      status_verifikasi: string;
      created_at: Date | string;
    }>(`
      SELECT id, nama_lengkap, organisasi, wilayah, whatsapp, email,
             status_verifikasi, created_at
      FROM users
      WHERE role = 'mitra_serap'
        AND onboarding_selesai = TRUE
        AND is_active = TRUE
      ORDER BY CASE WHEN status_verifikasi = 'Menunggu Validasi' THEN 0 ELSE 1 END, created_at DESC
    `),
  ]);

  return {
    lahan: lahanRes.rows.map((r) => ({
      id: r.id,
      tipe: "lahan" as const,
      namaPetak: r.nama_petak,
      desaBlok: r.desa_blok,
      luasHa: toNumber(r.luas_ha),
      komoditasAktif: r.komoditas_aktif,
      petaniNama: r.petani_nama,
      kecamatan: r.kecamatan_nama,
      statusVerifikasi: r.status_verifikasi,
      catatanPpl: r.catatan_ppl,
      createdAt: r.created_at,
    })),
    rencanaTanam: rencanaRes.rows.map((r) => ({
      id: r.id,
      tipe: "rencana-tanam" as const,
      namaPetak: r.nama_petak,
      petaniNama: r.petani_nama,
      kecamatan: r.kecamatan_nama,
      komoditas: r.komoditas_nama,
      luasTanamHa: toNumber(r.luas_tanam_ha),
      tanggalTanam: r.tanggal_tanam,
      estimasiPanenTanggal: r.estimasi_panen_tanggal,
      statusVerifikasi: r.status_verifikasi,
      catatanPpl: r.catatan_ppl,
      createdAt: r.created_at,
    })),
    laporanHama: hamaRes.rows.map((r) => ({
      id: r.id,
      tipe: "laporan-hama" as const,
      komoditas: r.komoditas,
      diagnosis: r.diagnosis,
      tingkatKeyakinan: r.tingkat_keyakinan,
      fotoUrl: r.foto_url,
      catatanPetani: r.catatan_petani,
      petaniNama: r.petani_nama,
      kecamatan: r.kecamatan_nama,
      statusVerifikasi: r.status_verifikasi,
      catatanPpl: r.catatan_ppl,
      createdAt: r.created_at,
    })),
    mitra: mitraRes.rows.map((r) => ({
      id: r.id,
      tipe: "mitra" as const,
      namaLengkap: r.nama_lengkap,
      organisasi: r.organisasi,
      wilayah: r.wilayah,
      whatsapp: r.whatsapp,
      email: r.email,
      statusVerifikasi:
        r.status_verifikasi === "Terverifikasi" ? "terverifikasi" : "menunggu",
      createdAt: r.created_at,
    })),
  };
}

export async function prosesVerifikasiLapangan(
  pemantauId: string,
  tipe: VerifikasiTipe,
  id: string,
  input: KeputusanVerifikasiBody
) {
  const mappedStatus =
    input.keputusan === "setujui"
      ? "terverifikasi"
      : input.keputusan === "revisi"
      ? "revisi"
      : "ditolak";

  const result = await withTransaction(async (client) => {
    if (tipe === "lahan") {
      const existing = await client.query<{
        id: string;
        user_id: string;
        nama_petak: string;
        status_verifikasi: string;
        kecamatan_id: string;
        luas_ha: string;
      }>(
        "SELECT id, user_id, nama_petak, status_verifikasi, kecamatan_id, luas_ha FROM lahan WHERE id = $1 FOR UPDATE",
        [id]
      );

      const row = existing.rows[0];
      if (!row) {
        throw new AppError(404, "LAPORAN_NOT_FOUND", "Laporan lahan tidak ditemukan.");
      }

      await client.query(
        `UPDATE lahan
         SET status_verifikasi = $1,
             catatan_ppl = $2,
             verified_by = $3,
             verified_at = NOW()
         WHERE id = $4`,
        [mappedStatus, input.catatanPpl ?? null, pemantauId, id]
      );

      if (mappedStatus === "terverifikasi" && row.status_verifikasi !== "terverifikasi") {
        const luas = toNumber(row.luas_ha);
        await client.query(
          `UPDATE kecamatan
           SET terverifikasi_ha = terverifikasi_ha + $1,
               menunggu_verifikasi_ha = GREATEST(0, menunggu_verifikasi_ha - $1)
           WHERE id = $2`,
          [luas, row.kecamatan_id]
        );
      }

      if (mappedStatus === "terverifikasi") {
        await client.query(
          `UPDATE users
           SET status_verifikasi = 'Terverifikasi'
           WHERE id = $1 AND role = 'petani' AND status_verifikasi <> 'Terverifikasi'`,
          [row.user_id]
        );
      }

      return {
        tipe,
        id,
        targetUserId: row.user_id,
        label: `Petak lahan "${row.nama_petak}"`,
        href: "/dasbor/petani/lahan",
        statusVerifikasi: mappedStatus,
        catatanPpl: input.catatanPpl ?? null,
      };
    }

    if (tipe === "laporan-hama") {
      const existing = await client.query<{
        id: string;
        user_id: string;
        komoditas: string;
      }>(
        "SELECT id, user_id, komoditas FROM laporan_hama WHERE id = $1 FOR UPDATE",
        [id]
      );

      const row = existing.rows[0];
      if (!row) {
        throw new AppError(404, "LAPORAN_NOT_FOUND", "Laporan hama tidak ditemukan.");
      }

      await client.query(
        `UPDATE laporan_hama
         SET status_verifikasi = $1,
             catatan_ppl = $2,
             verified_by = $3,
             verified_at = NOW()
         WHERE id = $4`,
        [mappedStatus, input.catatanPpl ?? null, pemantauId, id]
      );

      return {
        tipe,
        id,
        targetUserId: row.user_id,
        label: `Laporan foto daun (${row.komoditas})`,
        href: "/dasbor/petani/klinik",
        statusVerifikasi: mappedStatus,
        catatanPpl: input.catatanPpl ?? null,
      };
    }

    if (tipe === "mitra") {
      const existing = await client.query<{
        id: string;
        nama_lengkap: string;
      }>(
        "SELECT id, nama_lengkap FROM users WHERE id = $1 AND role = 'mitra_serap' AND is_active = TRUE FOR UPDATE",
        [id]
      );

      const row = existing.rows[0];
      if (!row) {
        throw new AppError(404, "MITRA_NOT_FOUND", "Akun Mitra Serap tidak ditemukan.");
      }

      const nextUserStatus =
        input.keputusan === "setujui" ? "Terverifikasi" : "Menunggu Validasi";

      await client.query(
        "UPDATE users SET status_verifikasi = $1 WHERE id = $2",
        [nextUserStatus, id]
      );

      return {
        tipe,
        id,
        targetUserId: row.id,
        label: `Akun Mitra Serap ${row.nama_lengkap}`,
        href: "/dasbor/mitra/profil",
        statusVerifikasi: mappedStatus,
        catatanPpl: input.catatanPpl ?? null,
      };
    }

    // tipe === "rencana-tanam"
    const existing = await client.query<{
      id: string;
      user_id: string;
      status_verifikasi: string;
      kecamatan_id: string;
      kuota_komoditas_id: string | null;
      luas_tanam_ha: string;
    }>(
      `SELECT id, user_id, status_verifikasi, kecamatan_id, kuota_komoditas_id, luas_tanam_ha
       FROM rencana_tanam
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    const row = existing.rows[0];
    if (!row) {
      throw new AppError(404, "LAPORAN_NOT_FOUND", "Laporan rencana tanam tidak ditemukan.");
    }

    await client.query(
      `UPDATE rencana_tanam
       SET status_verifikasi = $1,
           catatan_ppl = $2,
           verified_by = $3,
           verified_at = NOW()
       WHERE id = $4`,
      [mappedStatus, input.catatanPpl ?? null, pemantauId, id]
    );

    if (mappedStatus === "terverifikasi" && row.status_verifikasi !== "terverifikasi") {
      const luas = toNumber(row.luas_tanam_ha);
      if (row.kuota_komoditas_id) {
        await client.query(
          `UPDATE kuota_komoditas
           SET luas_terverifikasi_ha = luas_terverifikasi_ha + $1,
               luas_menunggu_verifikasi_ha = GREATEST(0, luas_menunggu_verifikasi_ha - $1)
           WHERE id = $2`,
          [luas, row.kuota_komoditas_id]
        );
      }
      await client.query(
        `UPDATE kecamatan
         SET terverifikasi_ha = terverifikasi_ha + $1,
             menunggu_verifikasi_ha = GREATEST(0, menunggu_verifikasi_ha - $1)
         WHERE id = $2`,
        [luas, row.kecamatan_id]
      );
    }

    return {
      tipe,
      id,
      targetUserId: row.user_id,
      label: `Rencana tanam ${toNumber(row.luas_tanam_ha).toFixed(2)} ha`,
      href: "/dasbor/petani/perencana-tanam",
      statusVerifikasi: mappedStatus,
      catatanPpl: input.catatanPpl ?? null,
    };
  });

  void createNotificationSafe({
    userId: result.targetUserId,
    kategori: "verifikasi",
    badge:
      result.statusVerifikasi === "terverifikasi"
        ? "Terverifikasi PPL"
        : result.statusVerifikasi === "revisi"
        ? "Perlu Revisi"
        : "Ditolak PPL",
    badgeTone:
      result.statusVerifikasi === "terverifikasi"
        ? "aman"
        : result.statusVerifikasi === "revisi"
        ? "waspada"
        : "penuh",
    judul: `${result.label} ${
      result.statusVerifikasi === "terverifikasi"
        ? "Disetujui"
        : result.statusVerifikasi === "revisi"
        ? "Perlu Revisi"
        : "Ditolak"
    }`,
    deskripsi:
      result.catatanPpl ||
      "Pemantau DTPHP Kabupaten Malang telah memproses laporan Anda.",
    primaryLabel: "Lihat Detail",
    primaryHref: result.href,
  });

  return {
    tipe: result.tipe,
    id: result.id,
    statusVerifikasi: result.statusVerifikasi,
    catatanPpl: result.catatanPpl,
  };
}
