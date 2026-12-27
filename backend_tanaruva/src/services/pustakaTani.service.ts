import { query } from "../config/db";
import { AppError } from "../utils/errors";
import type {
  CreatePustakaBody,
  ListPustakaQuery,
  UpdatePustakaBody,
} from "../validators/pustakaTani.validator";

interface PustakaDbRow {
  id: string;
  slug: string;
  judul: string;
  ringkasan: string;
  kategori: string;
  komoditas_id: string | null;
  komoditas_nama: string;
  badge_label: string;
  waktu_baca: string;
  siklus_panen: string;
  ketinggian: string;
  kuota_referensi: string;
  harga_acuan: string;
  lokasi_foto: string;
  gambar_url: string;
  peta_query: string;
  bagian_json: unknown;
  status: string;
  author_id: string | null;
  published_at: Date | string;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapPustaka(row: PustakaDbRow) {
  return {
    id: row.id,
    slug: row.slug,
    judul: row.judul,
    ringkasan: row.ringkasan,
    kategori: row.kategori,
    komoditasId: row.komoditas_id,
    komoditas: row.komoditas_nama,
    badgeLabel: row.badge_label,
    waktuBaca: row.waktu_baca,
    siklusPanen: row.siklus_panen,
    ketinggian: row.ketinggian,
    kuotaReferensi: row.kuota_referensi,
    hargaAcuan: row.harga_acuan,
    lokasiFoto: row.lokasi_foto,
    gambar: row.gambar_url,
    petaQuery: row.peta_query,
    bagian: row.bagian_json,
    status: row.status,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 140);
}

export async function listPustakaTani(filters: ListPustakaQuery) {
  const conditions: string[] = ["status = 'terbit'"];
  const params: unknown[] = [];

  if (filters.kategori && filters.kategori !== "Semua") {
    params.push(filters.kategori);
    conditions.push(`kategori = $${params.length}`);
  }
  if (filters.komoditas) {
    params.push(`%${filters.komoditas}%`);
    conditions.push(`komoditas_nama ILIKE $${params.length}`);
  }
  if (filters.q) {
    params.push(`%${filters.q}%`);
    conditions.push(
      `(judul ILIKE $${params.length} OR ringkasan ILIKE $${params.length} OR komoditas_nama ILIKE $${params.length})`
    );
  }

  const result = await query<PustakaDbRow>(
    `SELECT * FROM pustaka_tani
     WHERE ${conditions.join(" AND ")}
     ORDER BY published_at DESC, created_at DESC`,
    params
  );

  return result.rows.map(mapPustaka);
}

export async function getPustakaBySlug(slug: string) {
  const result = await query<PustakaDbRow>(
    "SELECT * FROM pustaka_tani WHERE slug = $1 AND status = 'terbit'",
    [slug]
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(
      404,
      "PUSTAKA_NOT_FOUND",
      `Panduan Pustaka Tani "${slug}" tidak ditemukan.`
    );
  }

  return mapPustaka(row);
}

export async function createPustakaTani(authorId: string, input: CreatePustakaBody) {
  const slug = input.slug ?? `${slugify(input.judul)}-${Date.now().toString(36).slice(-4)}`;
  const badgeLabel =
    input.badgeLabel ?? `${input.kategori.toUpperCase()} ${input.komoditasNama.split(" ")[0]?.toUpperCase() ?? ""}`.trim();

  const result = await query<PustakaDbRow>(
    `INSERT INTO pustaka_tani (
       slug, judul, ringkasan, kategori, komoditas_id, komoditas_nama,
       badge_label, waktu_baca, siklus_panen, ketinggian, kuota_referensi,
       harga_acuan, lokasi_foto, gambar_url, peta_query, bagian_json, status, author_id
     )
     VALUES (
       $1, $2, $3, $4, $5, $6,
       $7, $8, $9, $10, $11,
       $12, $13, $14, $15, $16::jsonb, $17, $18
     )
     RETURNING *`,
    [
      slug,
      input.judul,
      input.ringkasan,
      input.kategori,
      input.komoditasId ?? null,
      input.komoditasNama,
      badgeLabel,
      input.waktuBaca ?? "5 menit baca",
      input.siklusPanen ?? "75 hari",
      input.ketinggian ?? "500–1.200 mdpl",
      input.kuotaReferensi ?? "Zona Hijau",
      input.hargaAcuan ?? "Rp15.000/kg",
      input.lokasiFoto ?? "Kabupaten Malang",
      input.gambarUrl ?? "/images/komoditas-kubis-kentang.jpg",
      input.petaQuery ?? "",
      JSON.stringify(input.bagian),
      input.status ?? "terbit",
      authorId,
    ]
  );

  const created = result.rows[0];
  if (!created) {
    throw new Error("Gagal menyimpan panduan Pustaka Tani.");
  }

  return mapPustaka(created);
}

export async function updatePustakaTani(slug: string, input: UpdatePustakaBody) {
  const result = await query<PustakaDbRow>(
    `UPDATE pustaka_tani
     SET judul = COALESCE($1, judul),
         ringkasan = COALESCE($2, ringkasan),
         kategori = COALESCE($3, kategori),
         komoditas_id = COALESCE($4, komoditas_id),
         komoditas_nama = COALESCE($5, komoditas_nama),
         badge_label = COALESCE($6, badge_label),
         waktu_baca = COALESCE($7, waktu_baca),
         siklus_panen = COALESCE($8, siklus_panen),
         ketinggian = COALESCE($9, ketinggian),
         kuota_referensi = COALESCE($10, kuota_referensi),
         harga_acuan = COALESCE($11, harga_acuan),
         lokasi_foto = COALESCE($12, lokasi_foto),
         gambar_url = COALESCE($13, gambar_url),
         peta_query = COALESCE($14, peta_query),
         bagian_json = COALESCE($15::jsonb, bagian_json),
         status = COALESCE($16, status)
     WHERE slug = $17
     RETURNING *`,
    [
      input.judul ?? null,
      input.ringkasan ?? null,
      input.kategori ?? null,
      input.komoditasId ?? null,
      input.komoditasNama ?? null,
      input.badgeLabel ?? null,
      input.waktuBaca ?? null,
      input.siklusPanen ?? null,
      input.ketinggian ?? null,
      input.kuotaReferensi ?? null,
      input.hargaAcuan ?? null,
      input.lokasiFoto ?? null,
      input.gambarUrl ?? null,
      input.petaQuery ?? null,
      input.bagian ? JSON.stringify(input.bagian) : null,
      input.status ?? null,
      slug,
    ]
  );

  const updated = result.rows[0];
  if (!updated) {
    throw new AppError(404, "PUSTAKA_NOT_FOUND", `Panduan "${slug}" tidak ditemukan.`);
  }

  return mapPustaka(updated);
}

export async function deletePustakaTani(slug: string) {
  const result = await query<{ id: string }>(
    "DELETE FROM pustaka_tani WHERE slug = $1 RETURNING id",
    [slug]
  );

  if (result.rowCount === 0) {
    throw new AppError(404, "PUSTAKA_NOT_FOUND", `Panduan "${slug}" tidak ditemukan.`);
  }

  return { deleted: true, slug };
}
