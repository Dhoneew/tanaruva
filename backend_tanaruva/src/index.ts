import dns from "node:dns";
import { app } from "./app";
import { closeDatabasePool } from "./config/db";
import { env } from "./config/env";
import { logger } from "./config/logger";

dns.setDefaultResultOrder("ipv4first");

if (!process.env.VERCEL) {
  const server = app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      `Tanaruva Backend API aktif di http://localhost:${env.PORT}`
    );
  });

  let shuttingDown = false;

  const gracefulShutdown = (signal: string): void => {
    if (shuttingDown) return;
    shuttingDown = true;

    logger.info({ signal }, "Menerima sinyal penghentian, menutup koneksi secara sopan...");

    server.close(async (closeErr) => {
      if (closeErr) {
        logger.error({ err: closeErr }, "Gagal menutup HTTP server secara bersih");
        process.exit(1);
      }

      try {
        await closeDatabasePool();
        logger.info("Pool koneksi PostgreSQL berhasil ditutup.");
        process.exit(0);
      } catch (poolErr) {
        logger.error({ err: poolErr }, "Gagal menutup pool PostgreSQL");
        process.exit(1);
      }
    });
  };

  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
}

export default app;
