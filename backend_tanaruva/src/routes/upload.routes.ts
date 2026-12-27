import { Router } from "express";
import * as uploadController from "../controllers/upload.controller";
import { verifyToken } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/validate";
import { uuidParamSchema } from "../validators/petani.validator";
import { presignUploadBodySchema } from "../validators/upload.validator";

const router = Router();
router.use(verifyToken);

router.get("/", uploadController.listUploadsController);
router.post(
  "/presign",
  validateRequest({ body: presignUploadBodySchema }),
  uploadController.presignUploadController
);
router.post(
  "/:id/confirm",
  validateRequest({ params: uuidParamSchema }),
  uploadController.confirmUploadController
);
router.delete(
  "/:id",
  validateRequest({ params: uuidParamSchema }),
  uploadController.deleteUploadController
);

export default router;
