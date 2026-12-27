import type { Request, Response } from "express";
import * as petaPanganService from "../services/petaPangan.service";
import { sendSuccess } from "../utils/response";
import type {
  ListKecamatanQuery,
  ListKomoditasQuery,
  SimulasiKuotaBody,
} from "../validators/petaPangan.validator";

export async function ringkasanController(_req: Request, res: Response): Promise<void> {
  const data = await petaPanganService.getRingkasanPetaPangan();
  sendSuccess(res, {
    message: "Ringkasan kondisi pangan 33 kecamatan berhasil dimuat.",
    data,
  });
}

export async function listKecamatanController(req: Request, res: Response): Promise<void> {
  const filters = req.query as unknown as ListKecamatanQuery;
  const items = await petaPanganService.listKecamatan(filters);
  sendSuccess(res, {
    message: "Daftar kecamatan Peta Pangan berhasil dimuat.",
    data: items,
    meta: { total: items.length },
  });
}

export async function detailKecamatanController(req: Request, res: Response): Promise<void> {
  const kecamatanId = String(req.params.id ?? "");
  const data = await petaPanganService.getKecamatanById(kecamatanId);
  sendSuccess(res, {
    message: `Detail Peta Pangan Kecamatan ${data.nama} berhasil dimuat.`,
    data,
  });
}

export async function listKomoditasController(req: Request, res: Response): Promise<void> {
  const filters = req.query as unknown as ListKomoditasQuery;
  const data = await petaPanganService.listKomoditas(filters);
  sendSuccess(res, {
    message: "Daftar komoditas dan sebaran kuota berhasil dimuat.",
    data,
    meta: {
      totalKomoditas: data.komoditas.length,
      totalKuota: data.kuotaSebaran.length,
    },
  });
}

export async function simulasiKuotaController(req: Request, res: Response): Promise<void> {
  const data = await petaPanganService.simulasiKuotaTanam(req.body as SimulasiKuotaBody);
  sendSuccess(res, {
    message: "Simulasi dampak kuota tanam berhasil dihitung.",
    data,
  });
}
