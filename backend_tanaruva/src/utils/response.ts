import type { Response } from "express";
import { env } from "../config/env";
import type { UserRole } from "../types/express";

export interface SuccessEnvelopeOptions<T> {
  status?: number;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

/**
 * Mengirim respons JSON sukses dengan amplop seragam Tanaruva.
 */
export function sendSuccess<T>(
  res: Response,
  { status = 200, message, data, meta }: SuccessEnvelopeOptions<T>
): Response {
  const payload: {
    success: true;
    message: string;
    data: T;
    meta?: Record<string, unknown>;
  } = {
    success: true,
    message,
    data,
  };

  if (meta !== undefined) {
    payload.meta = meta;
  }

  return res.status(status).json(payload);
}

export interface UserDbRow {
  id: string;
  nama_lengkap: string;
  inisial: string;
  email: string;
  password_hash?: string | null;
  auth_provider: "local" | "google";
  google_sub?: string | null;
  role: UserRole;
  organisasi: string;
  kecamatan_id: string | null;
  wilayah: string;
  whatsapp: string;
  kode_instansi: string | null;
  status_verifikasi: "Terverifikasi" | "Menunggu Validasi";
  onboarding_selesai: boolean;
  is_active: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface UserLiveStatsDto {
  jumlahLahan: number;
  totalLuasLahanHa: number;
  tawaranMasukMenunggu: number;
  kesepakatanAktifDiterima: number;
  kebutuhanAktifCount: number;
  totalKesepakatanCount: number;
  antreanVerifikasiCount: number;
  unreadNotificationsCount: number;
}

export interface PublicUserDto {
  id: string;
  namaLengkap: string;
  inisial: string;
  email: string;
  authProvider: "local" | "google";
  role: UserRole;
  organisasi: string;
  kecamatanId: string | null;
  wilayah: string;
  whatsapp: string;
  kodeInstansi: string | null;
  statusVerifikasi: "Terverifikasi" | "Menunggu Validasi";
  onboardingSelesai: boolean;
  canManageKodeInstansi: boolean;
  createdAt: Date | string;
  stats?: UserLiveStatsDto;
}

/**
 * Menghapus password_hash dan kolom internal sensitif sebelum objek user dikirim ke klien.
 */
export function sanitizeUser(row: UserDbRow): PublicUserDto {
  const { password_hash: _removedPasswordHash, google_sub: _removedSub, ...safe } = row;
  void _removedPasswordHash;
  void _removedSub;

  return {
    id: safe.id,
    namaLengkap: safe.nama_lengkap,
    inisial: safe.inisial,
    email: safe.email,
    authProvider: safe.auth_provider,
    role: safe.role,
    organisasi: safe.organisasi,
    kecamatanId: safe.kecamatan_id,
    wilayah: safe.wilayah,
    whatsapp: safe.whatsapp,
    kodeInstansi: safe.kode_instansi,
    statusVerifikasi: safe.status_verifikasi,
    onboardingSelesai: safe.onboarding_selesai,
    canManageKodeInstansi:
      safe.role === "pemantau" &&
      env.pemantauMasterEmailList.includes(safe.email.toLowerCase()),
    createdAt: safe.created_at,
  };
}

/**
 * Konversi nilai NUMERIC PostgreSQL (string/number) menjadi number aman.
 */
export function toNumber(value: string | number | null | undefined, fallback = 0): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function buildInisial(namaLengkap: string): string {
  const parts = namaLengkap
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "TN";
  if (parts.length === 1) return (parts[0] ?? "TN").slice(0, 2).toUpperCase();
  const first = parts[0]?.[0] ?? "T";
  const second = parts[1]?.[0] ?? "N";
  return `${first}${second}`.toUpperCase();
}
