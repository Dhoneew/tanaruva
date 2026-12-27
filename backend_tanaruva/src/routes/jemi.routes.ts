import { Router } from "express";
import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import * as jemiController from "../controllers/jemi.controller";
import { requireRole, verifyToken } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/validate";
import {
  analisisDaunBodySchema,
  createLaporanHamaBodySchema,
  jemiRekomendasiBodySchema,
} from "../validators/jemi.validator";

/**
 * Mitigasi penyalahgunaan kuota AI: batas khusus per pengguna (30 permintaan / 5 menit).
 * Dinonaktifkan khusus di NODE_ENV=test agar pengujian otomatis tidak terganggu.
 */
const aiEndpointLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "test",
  keyGenerator: (req) => req.user?.id ?? req.ip ?? "anon",
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: "AI_RATE_LIMIT_EXCEEDED",
        message:
          "Permintaan ke asisten AI terlalu cepat. Tunggu sebentar lalu coba kembali.",
        requestId: res.locals.requestId ?? String(req.id ?? "unknown"),
      },
    });
  },
});

const router = Router();
router.use(verifyToken);

router.get("/riwayat", jemiController.listJemiRiwayatController);

router.post(
  "/rekomendasi",
  aiEndpointLimiter,
  validateRequest({ body: jemiRekomendasiBodySchema }),
  jemiController.jemiRekomendasiController
);

router.post(
  "/analisis-daun",
  requireRole(["petani"]),
  aiEndpointLimiter,
  validateRequest({ body: analisisDaunBodySchema }),
  jemiController.analisisDaunController
);

router.post(
  "/laporan-hama",
  requireRole(["petani"]),
  validateRequest({ body: createLaporanHamaBodySchema }),
  jemiController.createLaporanHamaController
);

export default router;
