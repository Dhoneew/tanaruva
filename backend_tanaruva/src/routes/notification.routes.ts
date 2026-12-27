import { Router } from "express";
import * as notificationController from "../controllers/notification.controller";
import { verifyToken } from "../middlewares/authMiddleware";
import { validateRequest } from "../middlewares/validate";
import { uuidParamSchema } from "../validators/petani.validator";

const router = Router();
router.use(verifyToken);

router.get("/", notificationController.listNotificationsController);
router.patch("/read-all", notificationController.markAllReadController);
router.patch(
  "/:id/read",
  validateRequest({ params: uuidParamSchema }),
  notificationController.markReadController
);

export default router;
