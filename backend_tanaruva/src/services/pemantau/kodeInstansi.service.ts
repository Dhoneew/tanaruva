import { randomInt } from "node:crypto";
import { query } from "../../config/db";
import { AppError } from "../../utils/errors";
import type { CreateKodeInstansiBody } from "../../validators/pemantau.validator";

interface KodeInstansiRow {
  kode: string;
  instansi: string;
  kuota_maks: number;
  terpakai: number;
  is_active: boolean;
  created_at: Date | string;
}

function mapKodeInstansi(r: KodeInstansiRow) {
  return {
    kode: r.kode,
    instansi: r.instansi,
    kuotaMaks: r.kuota_maks,
    terpakai: r.terpakai,
    sisaKuota: Math.max(0, r.kuota_maks - r.terpakai),
    isActive: r.is_active,
    createdAt: r.created_at,
  };
}

export async function listKodeInstansiPemantau() {
  const res = await query<KodeInstansiRow>(
    `SELECT kode, instansi, kuota_maks, terpakai, is_active, created_at
     FROM kode_instansi_pemantau
     ORDER BY is_active DESC, created_at DESC`
  );

  return res.rows.map(mapKodeInstansi);
}

export async function createKodeInstansiPemantau(input: CreateKodeInstansiBody) {
  const year = new Date().getUTCFullYear();
  const kode =
    input.kode?.trim().toUpperCase() ||
    `MLG-DTPHP-${year}-${String(randomInt(1000, 9999))}`;

  const dup = await query<{ kode: string }>(
    "SELECT kode FROM kode_instansi_pemantau WHERE kode = $1",
    [kode]
  );
  if (dup.rowCount && dup.rowCount > 0) {
    throw new AppError(
      409,
      "KODE_INSTANSI_EXISTS",
      `Kode instansi "${kode}" sudah terdaftar. Gunakan akhiran lain.`
    );
  }

  const inserted = await query<KodeInstansiRow>(
    `INSERT INTO kode_instansi_pemantau (kode, instansi, kuota_maks, terpakai, is_active)
     VALUES ($1, $2, $3, 0, TRUE)
     RETURNING kode, instansi, kuota_maks, terpakai, is_active, created_at`,
    [kode, input.instansi.trim(), input.kuotaMaks]
  );

  const row = inserted.rows[0];
  if (!row) {
    throw new Error("Gagal menerbitkan kode instansi baru.");
  }

  return mapKodeInstansi(row);
}

export async function toggleKodeInstansiStatus(kode: string, isActive: boolean) {
  const normalized = kode.trim().toUpperCase();
  const updated = await query<KodeInstansiRow>(
    `UPDATE kode_instansi_pemantau
     SET is_active = $1
     WHERE kode = $2
     RETURNING kode, instansi, kuota_maks, terpakai, is_active, created_at`,
    [isActive, normalized]
  );

  const row = updated.rows[0];
  if (!row) {
    throw new AppError(404, "KODE_INSTANSI_NOT_FOUND", "Kode instansi tidak ditemukan.");
  }

  return mapKodeInstansi(row);
}
