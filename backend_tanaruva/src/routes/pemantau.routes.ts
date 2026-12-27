import { Router } from "express";
import * as pemantauController from "../controllers/pemantau.controller";
import {
  requirePemantauMaster,
  requireRole,
  verifyToken,
} from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/validate";
import {
  createKodeInstansiBodySchema,
  keputusanVerifikasiBodySchema,
  kodeInstansiParamSchema,
  kuotaIdParamSchema,
  toggleKodeInstansiBodySchema,
  updateKuotaAmanBodySchema,
  updateSaranPenyaluranBodySchema,
  verifikasiParamSchema,
} from "../validators/pemantau.validator";
import { uuidParamSchema } from "../validators/petani.validator";

const router = Router();
router.use(verifyToken, requireRole(["pemantau"]));

router.get("/ringkasan", pemantauController.ringkasanPemantauController);

router.get("/verifikasi", pemantauController.listVerifikasiController);
router.patch(
  "/verifikasi/:tipe/:id",
  validateRequest({
    params: verifikasiParamSchema,
    body: keputusanVerifikasiBodySchema,
  }),
  pemantauController.prosesVerifikasiController
);

router.get("/kuota-aman", pemantauController.listKuotaAmanController);
router.patch(
  "/kuota-aman/:id",
  validateRequest({
    params: kuotaIdParamSchema,
    body: updateKuotaAmanBodySchema,
  }),
  pemantauController.updateKuotaAmanController
);

router.get("/saran-penyaluran", pemantauController.listSaranPenyaluranController);
router.patch(
  "/saran-penyaluran/:id",
  validateRequest({
    params: uuidParamSchema,
    body: updateSaranPenyaluranBodySchema,
  }),
  pemantauController.updateSaranPenyaluranController
);

// Khusus Pemantau Utama (PEMANTAU_MASTER_EMAILS di .env) — Pemantau lain otomatis ditolak 403
router.get(
  "/kode-instansi",
  requirePemantauMaster,
  pemantauController.listKodeInstansiController
);
router.post(
  "/kode-instansi",
  requirePemantauMaster,
  validateRequest({ body: createKodeInstansiBodySchema }),
  pemantauController.createKodeInstansiController
);
router.patch(
  "/kode-instansi/:kode/status",
  requirePemantauMaster,
  validateRequest({
    params: kodeInstansiParamSchema,
    body: toggleKodeInstansiBodySchema,
  }),
  pemantauController.toggleKodeInstansiController
);

export default router;
