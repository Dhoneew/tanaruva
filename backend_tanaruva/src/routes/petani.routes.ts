import { Router } from "express";
import * as petaniController from "../controllers/petani.controller";
import { requireRole, verifyToken } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/validate";
import {
  createLahanBodySchema,
  createPanenBodySchema,
  createRencanaTanamBodySchema,
  listPanenQuerySchema,
  proyeksiBulananQuerySchema,
  responTawaranBodySchema,
  tawaranParamSchema,
  updateLahanBodySchema,
  updatePanenBodySchema,
  updateRencanaTanamBodySchema,
  uuidParamSchema,
} from "../validators/petani.validator";

// ---------------------------------------------------------------------------
// Router /api/lahan (RBAC: petani + ABAC user_id)
// ---------------------------------------------------------------------------
export const lahanRouter = Router();
lahanRouter.use(verifyToken, requireRole(["petani"]));

lahanRouter.get("/", petaniController.listLahanController);
lahanRouter.get("/ringkasan", petaniController.ringkasanPetaniController);
lahanRouter.get(
  "/:id",
  validateRequest({ params: uuidParamSchema }),
  petaniController.detailLahanController
);
lahanRouter.post(
  "/",
  validateRequest({ body: createLahanBodySchema }),
  petaniController.createLahanController
);
lahanRouter.patch(
  "/:id",
  validateRequest({ params: uuidParamSchema, body: updateLahanBodySchema }),
  petaniController.updateLahanController
);
lahanRouter.delete(
  "/:id",
  validateRequest({ params: uuidParamSchema }),
  petaniController.deleteLahanController
);

// ---------------------------------------------------------------------------
// Router /api/rencana-tanam (RBAC: petani + ABAC + Transaksi Kuota)
// ---------------------------------------------------------------------------
export const rencanaTanamRouter = Router();
rencanaTanamRouter.use(verifyToken, requireRole(["petani"]));

rencanaTanamRouter.get("/", petaniController.listRencanaTanamController);
rencanaTanamRouter.get(
  "/:id",
  validateRequest({ params: uuidParamSchema }),
  petaniController.detailRencanaTanamController
);
rencanaTanamRouter.post(
  "/",
  validateRequest({ body: createRencanaTanamBodySchema }),
  petaniController.createRencanaTanamController
);
rencanaTanamRouter.patch(
  "/:id",
  validateRequest({ params: uuidParamSchema, body: updateRencanaTanamBodySchema }),
  petaniController.updateRencanaTanamController
);
rencanaTanamRouter.delete(
  "/:id",
  validateRequest({ params: uuidParamSchema }),
  petaniController.deleteRencanaTanamController
);

// ---------------------------------------------------------------------------
// Router /api/panen (CRUD Panen + /proyeksi-bulanan + respon tawaran mitra)
// ---------------------------------------------------------------------------
export const panenRouter = Router();
panenRouter.use(verifyToken);

// WAJIB di atas route /:id agar tidak tertangkap sebagai parameter UUID
panenRouter.get(
  "/proyeksi-bulanan",
  requireRole(["petani"]),
  validateRequest({ query: proyeksiBulananQuerySchema }),
  petaniController.proyeksiBulananController
);

panenRouter.get(
  "/tawaran-masuk",
  requireRole(["petani"]),
  petaniController.listTawaranMasukController
);

panenRouter.patch(
  "/tawaran/:tawaranId/respon",
  requireRole(["petani"]),
  validateRequest({ params: tawaranParamSchema, body: responTawaranBodySchema }),
  petaniController.respondTawaranController
);

panenRouter.get(
  "/",
  validateRequest({ query: listPanenQuerySchema }),
  petaniController.listPanenController
);
panenRouter.get(
  "/:id",
  validateRequest({ params: uuidParamSchema }),
  petaniController.detailPanenController
);
panenRouter.post(
  "/",
  requireRole(["petani"]),
  validateRequest({ body: createPanenBodySchema }),
  petaniController.createPanenController
);
panenRouter.patch(
  "/:id",
  requireRole(["petani"]),
  validateRequest({ params: uuidParamSchema, body: updatePanenBodySchema }),
  petaniController.updatePanenController
);
panenRouter.delete(
  "/:id",
  requireRole(["petani"]),
  validateRequest({ params: uuidParamSchema }),
  petaniController.cancelPanenController
);
