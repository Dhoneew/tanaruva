import { Router } from "express";
import * as mitraController from "../controllers/mitra.controller";
import { requireRole, verifyToken } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/validate";
import {
  batalKesepakatanBodySchema,
  createKebutuhanBodySchema,
  createKesepakatanBodySchema,
  updateKebutuhanBodySchema,
} from "../validators/mitra.validator";
import { listPanenQuerySchema, uuidParamSchema } from "../validators/petani.validator";

const router = Router();
router.use(verifyToken, requireRole(["mitra_serap"]));

router.get("/ringkasan", mitraController.ringkasanMitraController);

router.get("/kebutuhan", mitraController.listKebutuhanController);
router.post(
  "/kebutuhan",
  validateRequest({ body: createKebutuhanBodySchema }),
  mitraController.createKebutuhanController
);
router.patch(
  "/kebutuhan/:id",
  validateRequest({ params: uuidParamSchema, body: updateKebutuhanBodySchema }),
  mitraController.updateKebutuhanController
);
router.delete(
  "/kebutuhan/:id",
  validateRequest({ params: uuidParamSchema }),
  mitraController.deleteKebutuhanController
);

router.get(
  "/penawaran",
  validateRequest({ query: listPanenQuerySchema }),
  mitraController.listPenawaranSiapSerapController
);

router.get("/kesepakatan", mitraController.listKesepakatanController);
router.post(
  "/kesepakatan",
  validateRequest({ body: createKesepakatanBodySchema }),
  mitraController.createKesepakatanController
);
router.patch(
  "/kesepakatan/:id/batal",
  validateRequest({ params: uuidParamSchema, body: batalKesepakatanBodySchema }),
  mitraController.cancelKesepakatanController
);
router.patch(
  "/kesepakatan/:id/selesai",
  validateRequest({ params: uuidParamSchema }),
  mitraController.completeKesepakatanController
);

export default router;
