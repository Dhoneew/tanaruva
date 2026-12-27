import { Router } from "express";
import * as petaPanganController from "../controllers/petaPangan.controller";
import { validateRequest } from "../middlewares/validate";
import {
  kecamatanParamSchema,
  listKecamatanQuerySchema,
  listKomoditasQuerySchema,
  simulasiKuotaBodySchema,
} from "../validators/petaPangan.validator";

const router = Router();

router.get("/ringkasan", petaPanganController.ringkasanController);
router.get(
  "/kecamatan",
  validateRequest({ query: listKecamatanQuerySchema }),
  petaPanganController.listKecamatanController
);
router.get(
  "/kecamatan/:id",
  validateRequest({ params: kecamatanParamSchema }),
  petaPanganController.detailKecamatanController
);
router.get(
  "/komoditas",
  validateRequest({ query: listKomoditasQuerySchema }),
  petaPanganController.listKomoditasController
);
router.post(
  "/simulasi-kuota",
  validateRequest({ body: simulasiKuotaBodySchema }),
  petaPanganController.simulasiKuotaController
);

export default router;
