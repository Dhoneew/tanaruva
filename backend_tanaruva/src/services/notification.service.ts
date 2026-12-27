import { query } from "../config/db";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { AppError } from "../utils/errors";

export interface CreateNotificationInput {
  userId: string;
  kategori: "kuota_panen" | "verifikasi" | "lainnya";
  badge: string;
  badgeTone: "aman" | "waspada" | "penuh" | "netral";
  judul: string;
  deskripsi: string;
  primaryLabel?: string;
  primaryHref?: string;
}

function formatRelativeTimeId(dateVal: Date | string): string {
  const date = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
  const diffMs = Date.now() - date.getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 2) return "Baru saja";
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Kemarin";
  return `${days} hari lalu`;
}

export async function createNotificationSafe(
  input: CreateNotificationInput
): Promise<void> {
  try {
    await query(
      `INSERT INTO notifications (
         user_id, kategori, badge, badge_tone, judul, deskripsi,
         primary_label, primary_href
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        input.userId,
        input.kategori,
        input.badge,
        input.badgeTone,
        input.judul,
        input.deskripsi,
        input.primaryLabel ?? null,
        input.primaryHref ?? null,
      ]
    );
  } catch (err) {
    logger.warn({ err, userId: input.userId }, "Gagal menyimpan notifikasi baru");
  }
}

export async function notifyAllPemantauSafe(
  input: Omit<CreateNotificationInput, "userId">
): Promise<void> {
  try {
    const pemantauUsers = await query<{ id: string }>(
      "SELECT id FROM users WHERE role = 'pemantau' AND is_active = TRUE"
    );
    await Promise.all(
      pemantauUsers.rows.map((u) =>
        createNotificationSafe({ ...input, userId: u.id })
      )
    );
  } catch (err) {
    logger.warn({ err }, "Gagal mengirim notifikasi ke pemantau");
  }
}

/**
 * Mengirim notifikasi khusus ke akun Pemantau Utama (PEMANTAU_MASTER_EMAILS di .env).
 * Jika daftar master kosong, fallback aman ke seluruh pemantau aktif.
 */
export async function notifyPemantauMastersSafe(
  input: Omit<CreateNotificationInput, "userId">
): Promise<number> {
  try {
    const masterEmails = env.pemantauMasterEmailList;
    const recipients =
      masterEmails.length > 0
        ? await query<{ id: string }>(
            `SELECT id FROM users
             WHERE role = 'pemantau'
               AND is_active = TRUE
               AND LOWER(email) = ANY($1::text[])`,
            [masterEmails]
          )
        : await query<{ id: string }>(
            "SELECT id FROM users WHERE role = 'pemantau' AND is_active = TRUE"
          );

    await Promise.all(
      recipients.rows.map((u) =>
        createNotificationSafe({ ...input, userId: u.id })
      )
    );
    return recipients.rows.length;
  } catch (err) {
    logger.warn({ err }, "Gagal mengirim notifikasi ke Pemantau Utama");
    return 0;
  }
}

export async function listUserNotifications(userId: string) {
  const result = await query<{
    id: string;
    kategori: "kuota_panen" | "verifikasi" | "lainnya";
    badge: string;
    badge_tone: "aman" | "waspada" | "penuh" | "netral";
    judul: string;
    deskripsi: string;
    primary_label: string | null;
    primary_href: string | null;
    is_read: boolean;
    created_at: Date | string;
  }>(
    `SELECT id, kategori, badge, badge_tone, judul, deskripsi,
            primary_label, primary_href, is_read, created_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 30`,
    [userId]
  );

  const items = result.rows.map((r) => ({
    id: r.id,
    kategori: r.kategori,
    badge: r.badge,
    badgeTone: r.badge_tone,
    waktu: formatRelativeTimeId(r.created_at),
    judul: r.judul,
    deskripsi: r.deskripsi,
    unread: !r.is_read,
    ...(r.primary_label && r.primary_href
      ? { primaryAction: { label: r.primary_label, href: r.primary_href } }
      : {}),
  }));

  const unreadCount = items.filter((item) => item.unread).length;
  return { items, unreadCount };
}

export async function markNotificationRead(id: string, userId: string) {
  const res = await query<{ id: string }>(
    "UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2 RETURNING id",
    [id, userId]
  );
  if (res.rowCount === 0) {
    throw new AppError(404, "NOTIFICATION_NOT_FOUND", "Notifikasi tidak ditemukan.");
  }
  return { id, read: true };
}

export async function markAllNotificationsRead(userId: string) {
  const res = await query(
    "UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE",
    [userId]
  );
  return { markedCount: res.rowCount ?? 0 };
}
