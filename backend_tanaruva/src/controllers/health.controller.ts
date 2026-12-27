import type { Request, Response } from "express";
import { checkDatabaseHealth } from "../config/db";

/**
 * GET /health (standar Pertemuan 15):
 * Mengembalikan 200 jika proses hidup dan PostgreSQL menjawab SELECT 1,
 * atau 503 jika database tidak tersedia.
 */
export async function healthController(_req: Request, res: Response): Promise<void> {
  const dbOk = await checkDatabaseHealth();
  if (!dbOk) {
    res.status(503).json({
      success: false,
      status: "db_unavailable",
      service: "backend_tanaruva",
      timestamp: new Date().toISOString(),
    });
    return;
  }

  res.status(200).json({
    success: true,
    status: "ok",
    service: "backend_tanaruva",
    database: "connected",
    timestamp: new Date().toISOString(),
  });
}
