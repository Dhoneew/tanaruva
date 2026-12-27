import type { Request, Response } from "express";
import * as jemiService from "../services/jemi.service";
import type { AuthenticatedUser } from "../types/express";
import { AppError } from "../utils/errors";
import { sendSuccess } from "../utils/response";
import type {
  AnalisisDaunBody,
  CreateLaporanHamaBody,
  JemiRekomendasiBody,
} from "../validators/jemi.validator";

function getActor(req: Request, res: Response): AuthenticatedUser {
  const user = res.locals.user ?? req.user;
  if (!user) {
    throw new AppError(401, "AUTH_UNAUTHORIZED", "Masuk terlebih dahulu untuk berkonsultasi dengan Jemi.");
  }
  return user;
}

export async function listJemiRiwayatController(req: Request, res: Response): Promise<void> {
  const user = getActor(req, res);
  const items = await jemiService.listJemiChatHistory(user.id);
  sendSuccess(res, {
    message: "Riwayat obrolan Asisten Jemi berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function jemiRekomendasiController(req: Request, res: Response): Promise<void> {
  const user = getActor(req, res);
  const data = await jemiService.generateJemiRekomendasi(
    user,
    req.body as JemiRekomendasiBody
  );

  sendSuccess(res, {
    message: "Rekomendasi Asisten Jemi berhasil disusun.",
    data,
  });
}

export async function analisisDaunController(req: Request, res: Response): Promise<void> {
  const user = getActor(req, res);
  const data = await jemiService.analisisFotoDaun(user, req.body as AnalisisDaunBody);
  sendSuccess(res, {
    message: "Analisis foto daun selesai diproses.",
    data,
  });
}

export async function createLaporanHamaController(req: Request, res: Response): Promise<void> {
  const user = getActor(req, res);
  const data = await jemiService.createLaporanHamaPpl(
    user,
    req.body as CreateLaporanHamaBody
  );
  sendSuccess(res, {
    status: 201,
    message: "Laporan foto daun berhasil dikirim ke antrean Verifikasi Lapangan PPL.",
    data,
  });
}
