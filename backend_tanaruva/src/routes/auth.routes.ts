import { Router } from "express";
import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import * as authController from "../controllers/auth.controller";
import { verifyToken } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/validate";
import {
  deleteAccountBodySchema,
  googleAuthBodySchema,
  loginBodySchema,
  onboardingBodySchema,
  registerBodySchema,
  requestPemantauAccessBodySchema,
  updateProfileBodySchema,
  verifyKodeInstansiQuerySchema,
} from "../validators/auth.validator";

/**
 * Rate limiter khusus autentikasi & validasi kode instansi (anti brute-force).
 * 40 percobaan per 15 menit per IP; dinonaktifkan di NODE_ENV=test.
 */
const authBruteForceLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "test",
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: "AUTH_RATE_LIMIT_EXCEEDED",
        message:
          "Terlalu banyak percobaan masuk atau verifikasi kode. Tunggu beberapa menit lalu coba lagi.",
        requestId: res.locals.requestId ?? String(req.id ?? "unknown"),
      },
    });
  },
});

const router = Router();

router.post(
  "/register",
  authBruteForceLimiter,
  validateRequest({ body: registerBodySchema }),
  authController.registerController
);
router.post(
  "/login",
  authBruteForceLimiter,
  validateRequest({ body: loginBodySchema }),
  authController.loginController
);
router.post(
  "/google",
  authBruteForceLimiter,
  validateRequest({ body: googleAuthBodySchema }),
  authController.googleAuthController
);
router.get(
  "/verify-kode-instansi",
  authBruteForceLimiter,
  validateRequest({ query: verifyKodeInstansiQuerySchema }),
  authController.verifyKodeInstansiController
);
router.post("/logout", authController.logoutController);

router.get("/me", verifyToken, authController.getMeController);
router.post(
  "/request-pemantau-access",
  verifyToken,
  validateRequest({ body: requestPemantauAccessBodySchema }),
  authController.requestPemantauAccessController
);
router.patch(
  "/onboarding",
  verifyToken,
  validateRequest({ body: onboardingBodySchema }),
  authController.onboardingController
);
router.patch(
  "/profile",
  verifyToken,
  validateRequest({ body: updateProfileBodySchema }),
  authController.updateProfileController
);
router.delete(
  "/account",
  verifyToken,
  validateRequest({ body: deleteAccountBodySchema }),
  authController.deleteAccountController
);

export default router;
