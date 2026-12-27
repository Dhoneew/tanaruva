import type { Request, Response } from "express";
import * as pemantauService from "../services/pemantau.service";
import { AppError } from "../utils/errors";
import { sendSuccess } from "../utils/response";
import type {
  CreateKodeInstansiBody,
  KeputusanVerifikasiBody,
  ToggleKodeInstansiBody,
  UpdateKuotaAmanBody,
  UpdateSaranPenyaluranBody,
} from "../validators/pemantau.validator";

function getPemantauId(req: Request, res: Response): string {
  const id = res.locals.user?.id ?? req.user?.id;
  if (!id) throw new AppError(401, "AUTH_UNAUTHORIZED", "Sesi pemantau tidak ditemukan.");
  return id;
}

export async function ringkasanPemantauController(
  _req: Request,
  res: Response
): Promise<void> {
  const data = await pemantauService.getRingkasanPemantau();
  sendSuccess(res, {
    message: "Ringkasan ketahanan pangan Kabupaten Malang berhasil dimuat.",
    data,
  });
}

export async function listVerifikasiController(_req: Request, res: Response): Promise<void> {
  const data = await pemantauService.listAntreanVerifikasi();
  sendSuccess(res, {
    message: "Antrean verifikasi lapangan PPL berhasil dimuat.",
    data,
    meta: {
      totalLahan: data.lahan.length,
      totalRencanaTanam: data.rencanaTanam.length,
      totalLaporanHama: data.laporanHama.length,
      totalMitra: data.mitra.length,
    },
  });
}

export async function prosesVerifikasiController(req: Request, res: Response): Promise<void> {
  const pemantauId = getPemantauId(req, res);
  const tipe = req.params.tipe as pemantauService.VerifikasiTipe;
  const id = String(req.params.id ?? "");

  const result = await pemantauService.prosesVerifikasiLapangan(
    pemantauId,
    tipe,
    id,
    req.body as KeputusanVerifikasiBody
  );

  sendSuccess(res, {
    message: "Keputusan verifikasi lapangan berhasil disimpan.",
    data: result,
  });
}

export async function listKuotaAmanController(_req: Request, res: Response): Promise<void> {
  const items = await pemantauService.listKuotaAman();
  sendSuccess(res, {
    message: "Daftar batas kuota aman komoditas berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function updateKuotaAmanController(req: Request, res: Response): Promise<void> {
  const pemantauId = getPemantauId(req, res);
  const kuotaId = String(req.params.id ?? "");

  const result = await pemantauService.updateKuotaAman(
    pemantauId,
    kuotaId,
    req.body as UpdateKuotaAmanBody
  );

  sendSuccess(res, {
    message: "Batas kuota aman wilayah berhasil diperbarui dan dicatat di riwayat kalibrasi.",
    data: result,
  });
}

export async function listSaranPenyaluranController(
  _req: Request,
  res: Response
): Promise<void> {
  const items = await pemantauService.listSaranPenyaluran();
  sendSuccess(res, {
    message: "Daftar saran penyaluran surplus antarwilayah berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function updateSaranPenyaluranController(
  req: Request,
  res: Response
): Promise<void> {
  const pemantauId = getPemantauId(req, res);
  const id = String(req.params.id ?? "");

  const result = await pemantauService.updateSaranPenyaluran(
    id,
    pemantauId,
    req.body as UpdateSaranPenyaluranBody
  );

  sendSuccess(res, {
    message: "Status arahan penyaluran surplus berhasil diperbarui.",
    data: result,
  });
}

export async function listKodeInstansiController(
  _req: Request,
  res: Response
): Promise<void> {
  const items = await pemantauService.listKodeInstansiPemantau();
  sendSuccess(res, {
    message: "Daftar kode instansi Pemantau DTPHP berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function createKodeInstansiController(
  req: Request,
  res: Response
): Promise<void> {
  const created = await pemantauService.createKodeInstansiPemantau(
    req.body as CreateKodeInstansiBody
  );
  sendSuccess(res, {
    status: 201,
    message: `Kode instansi ${created.kode} berhasil diterbitkan.`,
    data: created,
  });
}

export async function toggleKodeInstansiController(
  req: Request,
  res: Response
): Promise<void> {
  const kode = String(req.params.kode ?? "");
  const body = req.body as ToggleKodeInstansiBody;
  const updated = await pemantauService.toggleKodeInstansiStatus(kode, body.isActive);
  sendSuccess(res, {
    message: updated.isActive
      ? `Kode instansi ${updated.kode} diaktifkan kembali.`
      : `Kode instansi ${updated.kode} dinonaktifkan.`,
    data: updated,
  });
}
