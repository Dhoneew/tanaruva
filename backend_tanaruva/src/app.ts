import dns from "node:dns";
import cors from "cors";

dns.setDefaultResultOrder("ipv4first");
import express, { type Express } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { env } from "./config/env";
import { healthController } from "./controllers/health.controller";
import { globalErrorHandler, notFoundHandler } from "./middlewares/errorHandler";
import { requestLoggerMiddleware } from "./middlewares/requestLogger";
import apiRouter from "./routes";
import { AppError } from "./utils/errors";

export function createApp(): Express {
  const app = express();

  // 0. Trust proxy (wajib di balik reverse proxy agar IP rate limit akurat — P12 & P15)
  app.set("trust proxy", env.TRUST_PROXY);

  // 1. Structured HTTP logger + X-Request-Id (paling awal agar semua request tercatat — P12)
  app.use(requestLoggerMiddleware);

  // 2. Security headers via Helmet sebelum semua route (menghapus X-Powered-By — P12)
  app.use(helmet());

  // 3. CORS dengan daftar origin allowlist eksplisit (tanpa wildcard '*' — P12)
  app.use(
    cors({
      origin: (origin, callback) => {
        // Izinkan server-to-server / Thunder Client / curl tanpa Origin header
        if (!origin) {
          callback(null, true);
          return;
        }
        if (env.corsOriginList.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(
          new AppError(
            403,
            "CORS_ORIGIN_DENIED",
            `Origin "${origin}" tidak terdaftar pada daftar CORS yang diizinkan.`
          )
        );
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
      exposedHeaders: ["X-Request-Id"],
    })
  );

  // 4. Rate limiter global dengan header standar draft-8 (429 Too Many Requests — P12)
  // Di development, beri ruang lega karena Next.js SSR memanggil beberapa endpoint paralel per halaman dari IP lokal yang sama.
  const effectiveGlobalLimit =
    env.NODE_ENV === "development"
      ? Math.max(env.RATE_LIMIT_MAX, 1500)
      : env.RATE_LIMIT_MAX;

  app.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      limit: effectiveGlobalLimit,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      skip: (req) => env.NODE_ENV === "test" || req.path === "/health",
      handler: (req, res) => {
        res.status(429).json({
          success: false,
          error: {
            code: "RATE_LIMIT_EXCEEDED",
            message: "Terlalu banyak permintaan dari alamat ini. Coba lagi beberapa saat.",
            requestId: res.locals.requestId ?? String(req.id ?? "unknown"),
          },
        });
      },
    })
  );

  // 5. Parser JSON dengan batas aman
  app.use(express.json({ limit: "1mb" }));

  // 6. Endpoint root informasi & kesehatan sistem + koneksi database (P15)
  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Tanaruva Backend REST API aktif.",
      data: {
        service: "tanaruva-backend",
        health: "/health",
        publicSummary: "/api/peta-pangan/ringkasan",
      },
    });
  });

  app.get("/health", healthController);

  // 7. Seluruh modular router API Tanaruva
  app.use("/api", apiRouter);

  // Route uji internal khusus environment 'test' untuk memverifikasi error 500 tanpa stack trace (P12)
  if (env.NODE_ENV === "test") {
    app.get("/api/_test-boom", async () => {
      throw new Error("Simulasi kegagalan internal sensitif: db_secret=xyz");
    });
  }

  // 8. 404 Not Found + Global Error Handler 4 argumen (WAJIB paling akhir — P12)
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}

export const app = createApp();

export default app;
