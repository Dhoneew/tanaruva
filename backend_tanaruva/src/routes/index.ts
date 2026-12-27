import { Router } from "express";
import authRoutes from "./auth.routes";
import jemiRoutes from "./jemi.routes";
import mitraRoutes from "./mitra.routes";
import notificationRoutes from "./notification.routes";
import pemantauRoutes from "./pemantau.routes";
import petaPanganRoutes from "./petaPangan.routes";
import { lahanRouter, panenRouter, rencanaTanamRouter } from "./petani.routes";
import pustakaTaniRoutes from "./pustakaTani.routes";
import uploadRoutes from "./upload.routes";

const apiRouter = Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/peta-pangan", petaPanganRoutes);
apiRouter.use("/pustaka-tani", pustakaTaniRoutes);
apiRouter.use("/lahan", lahanRouter);
apiRouter.use("/rencana-tanam", rencanaTanamRouter);
apiRouter.use("/panen", panenRouter);
apiRouter.use("/mitra-serap", mitraRoutes);
apiRouter.use("/pemantau", pemantauRoutes);
apiRouter.use("/jemi", jemiRoutes);
apiRouter.use("/uploads", uploadRoutes);
apiRouter.use("/notifications", notificationRoutes);

export default apiRouter;
