import type { Request, Response } from "express";
import * as mitraService from "../services/mitra.service";
import * as petaniService from "../services/petani.service";
import type { AuthenticatedUser } from "../types/express";
import { AppError } from "../utils/errors";
import { sendSuccess } from "../utils/response";
import type {
  BatalKesepakatanBody,
  CreateKebutuhanBody,
  CreateKesepakatanBody,
  UpdateKebutuhanBody,
} from "../validators/mitra.validator";
import type { ListPanenQuery } from "../validators/petani.validator";

function getMitra(req: Request, res: Response): AuthenticatedUser {
  const actor = res.locals.user ?? req.user;
  if (!actor) throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi mitra tidak ditemukan.");
  return actor;
}

export async function ringkasanMitraController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const data = await mitraService.getRingkasanMitra(actor.id);
  sendSuccess(res, {
    message: "Ringkasan dasbor Mitra Serap berhasil dimuat.",
    data,
  });
}

export async function listKebutuhanController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const items = await mitraService.listKebutuhanSerap(actor.id);
  sendSuccess(res, {
    message: "Daftar kebutuhan pratanam berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function createKebutuhanController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const created = await mitraService.createKebutuhanSerap(
    actor.id,
    req.body as CreateKebutuhanBody
  );
  sendSuccess(res, {
    status: 201,
    message: "Kebutuhan pratanam berhasil dipublikasikan untuk petani Malang Raya.",
    data: created,
  });
}

export async function updateKebutuhanController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const updated = await mitraService.updateKebutuhanSerap(
    String(req.params.id ?? ""),
    actor.id,
    req.body as UpdateKebutuhanBody
  );
  sendSuccess(res, {
    message: "Kebutuhan pratanam berhasil diperbarui.",
    data: updated,
  });
}

export async function deleteKebutuhanController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const result = await mitraService.deleteKebutuhanSerap(
    String(req.params.id ?? ""),
    actor.id
  );
  sendSuccess(res, {
    message: "Kebutuhan pratanam berhasil dihapus.",
    data: result,
  });
}

export async function listPenawaranSiapSerapController(
  req: Request,
  res: Response
): Promise<void> {
  const actor = getMitra(req, res);
  const filters = req.query as unknown as ListPanenQuery;
  const items = await petaniService.listPanen(actor, filters);
  sendSuccess(res, {
    message: "Daftar penawaran panen siap serap berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function listKesepakatanController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const items = await mitraService.listKesepakatanMitra(actor.id);
  sendSuccess(res, {
    message: "Daftar kesepakatan pembelian berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function createKesepakatanController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const created = await mitraService.createKesepakatanMitra(
    actor.id,
    req.body as CreateKesepakatanBody
  );
  sendSuccess(res, {
    status: 201,
    message: "Tawaran pembelian berhasil dikirim ke petani.",
    data: created,
  });
}

export async function cancelKesepakatanController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const result = await mitraService.cancelKesepakatanMitra(
    String(req.params.id ?? ""),
    actor.id,
    req.body as BatalKesepakatanBody
  );
  sendSuccess(res, {
    message:
      "Kesepakatan dibatalkan dengan alasan tercatat dan stok petani telah dipulihkan.",
    data: result,
  });
}

export async function completeKesepakatanController(req: Request, res: Response): Promise<void> {
  const actor = getMitra(req, res);
  const result = await mitraService.completeKesepakatanMitra(
    String(req.params.id ?? ""),
    actor.id
  );
  sendSuccess(res, {
    message: "Kesepakatan ditandai selesai.",
    data: result,
  });
}
