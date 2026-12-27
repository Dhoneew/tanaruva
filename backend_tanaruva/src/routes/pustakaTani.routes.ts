import { Router } from "express";
import * as pustakaController from "../controllers/pustakaTani.controller";
import { requireRole, verifyToken } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/validate";
import {
  createPustakaBodySchema,
  listPustakaQuerySchema,
  slugParamSchema,
  updatePustakaBodySchema,
} from "../validators/pustakaTani.validator";

const router = Router();

// Publik: membaca daftar & detail panduan langsung di web
router.get(
  "/",
  validateRequest({ query: listPustakaQuerySchema }),
  pustakaController.listPustakaController
);
router.get(
  "/:slug",
  validateRequest({ params: slugParamSchema }),
  pustakaController.detailPustakaController
);

// Terproteksi RBAC Pemantau DTPHP
router.post(
  "/",
  verifyToken,
  requireRole(["pemantau"]),
  validateRequest({ body: createPustakaBodySchema }),
  pustakaController.createPustakaController
);
router.patch(
  "/:slug",
  verifyToken,
  requireRole(["pemantau"]),
  validateRequest({ params: slugParamSchema, body: updatePustakaBodySchema }),
  pustakaController.updatePustakaController
);
router.delete(
  "/:slug",
  verifyToken,
  requireRole(["pemantau"]),
  validateRequest({ params: slugParamSchema }),
  pustakaController.deletePustakaController
);

export default router;
