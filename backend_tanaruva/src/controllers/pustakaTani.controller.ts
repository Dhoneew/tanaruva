import type { Request, Response } from "express";
import * as pustakaService from "../services/pustakaTani.service";
import { AppError } from "../utils/errors";
import { sendSuccess } from "../utils/response";
import type {
  CreatePustakaBody,
  ListPustakaQuery,
  UpdatePustakaBody,
} from "../validators/pustakaTani.validator";

export async function listPustakaController(req: Request, res: Response): Promise<void> {
  const filters = req.query as unknown as ListPustakaQuery;
  const items = await pustakaService.listPustakaTani(filters);
  sendSuccess(res, {
    message: "Daftar panduan Pustaka Tani berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function detailPustakaController(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? "");
  const data = await pustakaService.getPustakaBySlug(slug);
  sendSuccess(res, {
    message: "Detail panduan Pustaka Tani berhasil dimuat.",
    data,
  });
}

export async function createPustakaController(req: Request, res: Response): Promise<void> {
  const userId = res.locals.user?.id ?? req.user?.id;
  if (!userId) throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi tidak ditemukan.");

  const created = await pustakaService.createPustakaTani(
    userId,
    req.body as CreatePustakaBody
  );
  sendSuccess(res, {
    status: 201,
    message: "Panduan Pustaka Tani berhasil diterbitkan.",
    data: created,
  });
}

export async function updatePustakaController(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? "");
  const updated = await pustakaService.updatePustakaTani(
    slug,
    req.body as UpdatePustakaBody
  );
  sendSuccess(res, {
    message: "Panduan Pustaka Tani berhasil diperbarui.",
    data: updated,
  });
}

export async function deletePustakaController(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? "");
  const result = await pustakaService.deletePustakaTani(slug);
  sendSuccess(res, {
    message: "Panduan Pustaka Tani berhasil dihapus.",
    data: result,
  });
}
