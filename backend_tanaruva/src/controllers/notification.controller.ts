import type { Request, Response } from "express";
import * as notificationService from "../services/notification.service";
import { AppError } from "../utils/errors";
import { sendSuccess } from "../utils/response";

function getUserId(req: Request, res: Response): string {
  const id = res.locals.user?.id ?? req.user?.id;
  if (!id) throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.");
  return id;
}

export async function listNotificationsController(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  const data = await notificationService.listUserNotifications(userId);
  sendSuccess(res, {
    message: "Notifikasi pengguna berhasil dimuat.",
    data,
  });
}

export async function markReadController(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  const id = String(req.params.id ?? "");
  const data = await notificationService.markNotificationRead(id, userId);
  sendSuccess(res, {
    message: "Notifikasi ditandai sudah dibaca.",
    data,
  });
}

export async function markAllReadController(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  const data = await notificationService.markAllNotificationsRead(userId);
  sendSuccess(res, {
    message: "Seluruh notifikasi ditandai sudah dibaca.",
    data,
  });
}
