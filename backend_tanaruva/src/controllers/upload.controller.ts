import type { Request, Response } from "express";
import * as uploadService from "../services/upload.service";
import { AppError } from "../utils/errors";
import { sendSuccess } from "../utils/response";
import type { PresignUploadBody } from "../validators/upload.validator";

function getUserId(req: Request, res: Response): string {
  const id = res.locals.user?.id ?? req.user?.id;
  if (!id) throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.");
  return id;
}

export async function listUploadsController(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  const category =
    typeof req.query.category === "string" && req.query.category.trim()
      ? req.query.category.trim()
      : undefined;
  const data = await uploadService.listUploadedFiles(userId, category);
  sendSuccess(res, {
    message: "Daftar berkas unggahan berhasil dimuat.",
    data,
  });
}

export async function presignUploadController(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  const data = await uploadService.createPresignedUpload(
    userId,
    req.body as PresignUploadBody
  );
  sendSuccess(res, {
    status: 201,
    message: "Presigned URL unggahan berhasil diterbitkan (berlaku 60 detik).",
    data,
  });
}

export async function confirmUploadController(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  const data = await uploadService.confirmUploadedFile(
    String(req.params.id ?? ""),
    userId
  );
  sendSuccess(res, {
    message: "Berkas unggahan terkonfirmasi siap digunakan.",
    data,
  });
}

export async function deleteUploadController(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  const data = await uploadService.deleteUploadedFile(
    String(req.params.id ?? ""),
    userId
  );
  sendSuccess(res, {
    message: "Objek storage dan catatan metadata berkas berhasil dihapus.",
    data,
  });
}
