import type { Request, Response } from "express";
import * as petaniService from "../services/petani.service";
import type { AuthenticatedUser } from "../types/express";
import { AppError } from "../utils/errors";
import { sendSuccess } from "../utils/response";
import type {
  CreateLahanBody,
  CreatePanenBody,
  CreateRencanaTanamBody,
  ListPanenQuery,
  ProyeksiBulananQuery,
  ResponTawaranBody,
  UpdateLahanBody,
  UpdatePanenBody,
  UpdateRencanaTanamBody,
} from "../validators/petani.validator";

function getActor(req: Request, res: Response): AuthenticatedUser {
  const actor = res.locals.user ?? req.user;
  if (!actor) {
    throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pengguna tidak ditemukan.");
  }
  return actor;
}

// --- LAHAN ---
export async function ringkasanPetaniController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const data = await petaniService.getRingkasanPetani(actor.id);
  sendSuccess(res, {
    message: "Ringkasan dasbor petani berhasil dimuat.",
    data,
  });
}

export async function listLahanController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const items = await petaniService.listLahanPetani(actor.id);
  sendSuccess(res, {
    message: "Daftar petak lahan petani berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function detailLahanController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const item = await petaniService.getLahanById(String(req.params.id ?? ""), actor.id);
  sendSuccess(res, {
    message: "Detail petak lahan berhasil dimuat.",
    data: item,
  });
}

export async function createLahanController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const created = await petaniService.createLahan(actor.id, req.body as CreateLahanBody);
  sendSuccess(res, {
    status: 201,
    message: "Petak lahan baru berhasil disimpan dan dikirim ke antrean verifikasi PPL.",
    data: created,
  });
}

export async function updateLahanController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const updated = await petaniService.updateLahan(
    String(req.params.id ?? ""),
    actor.id,
    req.body as UpdateLahanBody
  );
  sendSuccess(res, {
    message: "Data petak lahan berhasil diperbarui.",
    data: updated,
  });
}

export async function deleteLahanController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const result = await petaniService.deleteLahan(String(req.params.id ?? ""), actor.id);
  sendSuccess(res, {
    message: "Petak lahan berhasil dihapus.",
    data: result,
  });
}

// --- RENCANA TANAM ---
export async function listRencanaTanamController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const items = await petaniService.listRencanaTanamPetani(actor.id);
  sendSuccess(res, {
    message: "Daftar rencana tanam berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function detailRencanaTanamController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const item = await petaniService.getRencanaTanamById(
    String(req.params.id ?? ""),
    actor.id
  );
  sendSuccess(res, {
    message: "Detail rencana tanam berhasil dimuat.",
    data: item,
  });
}

export async function createRencanaTanamController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const created = await petaniService.createRencanaTanam(
    actor.id,
    req.body as CreateRencanaTanamBody
  );
  sendSuccess(res, {
    status: 201,
    message: "Rencana tanam berhasil disimpan dan kuota wilayah telah diperbarui.",
    data: created,
  });
}

export async function updateRencanaTanamController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const updated = await petaniService.updateRencanaTanam(
    String(req.params.id ?? ""),
    actor.id,
    req.body as UpdateRencanaTanamBody
  );
  sendSuccess(res, {
    message: "Rencana tanam berhasil diperbarui.",
    data: updated,
  });
}

export async function deleteRencanaTanamController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const result = await petaniService.deleteRencanaTanam(
    String(req.params.id ?? ""),
    actor.id
  );
  sendSuccess(res, {
    message: "Rencana tanam dibatalkan dan kuota wilayah dipulihkan.",
    data: result,
  });
}

// --- PANEN & PROYEKSI BULANAN ---
export async function listPanenController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const filters = req.query as unknown as ListPanenQuery;
  const items = await petaniService.listPanen(actor, filters);
  sendSuccess(res, {
    message: "Daftar penawaran panen berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function detailPanenController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const item = await petaniService.getPanenById(String(req.params.id ?? ""), actor);
  sendSuccess(res, {
    message: "Detail penawaran panen berhasil dimuat.",
    data: item,
  });
}

export async function createPanenController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const created = await petaniService.createPanen(actor.id, req.body as CreatePanenBody);
  sendSuccess(res, {
    status: 201,
    message: "Penawaran panen berhasil dipublikasikan bagi Mitra Serap Malang Raya.",
    data: created,
  });
}

export async function updatePanenController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const updated = await petaniService.updatePanen(
    String(req.params.id ?? ""),
    actor.id,
    req.body as UpdatePanenBody
  );
  sendSuccess(res, {
    message: "Data penawaran panen berhasil diperbarui.",
    data: updated,
  });
}

export async function cancelPanenController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const result = await petaniService.cancelPanenOffer(
    String(req.params.id ?? ""),
    actor.id
  );
  sendSuccess(res, {
    message:
      "Penawaran panen dibatalkan dan seluruh tawaran mitra yang belum disetujui otomatis ditutup.",
    data: result,
  });
}

export async function listTawaranMasukController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const items = await petaniService.listTawaranMasukPetani(actor.id);
  sendSuccess(res, {
    message: "Daftar tawaran masuk dari Mitra Serap berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function respondTawaranController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const result = await petaniService.respondToMitraOffer(
    String(req.params.tawaranId ?? ""),
    actor.id,
    req.body as ResponTawaranBody
  );
  sendSuccess(res, {
    message:
      result.status === "diterima"
        ? "Tawaran mitra diterima dan stok panen telah diperbarui."
        : "Tawaran mitra ditolak.",
    data: result,
  });
}

export async function proyeksiBulananController(req: Request, res: Response): Promise<void> {
  const actor = getActor(req, res);
  const { tahun } = req.query as unknown as ProyeksiBulananQuery;
  const data = await petaniService.getProyeksiPanenBulanan(actor.id, tahun);
  sendSuccess(res, {
    message: `Proyeksi panen bulanan tahun ${tahun} berhasil dimuat.`,
    data,
  });
}
