import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { Client } from "pg";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function initDatabase(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL belum diatur di berkas .env. Contoh: postgresql://postgres:PASSWORD@localhost:5432/tanaruva"
    );
  }

  const parsedUrl = new URL(databaseUrl);
  const host = parsedUrl.hostname.toLowerCase();
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";
  const sslMode = parsedUrl.searchParams.get("sslmode")?.toLowerCase();
  const useRemoteSsl = !isLocal && sslMode !== "disable";
  const targetDbName = parsedUrl.pathname.replace(/^\//, "").trim();

  if (!targetDbName || !/^[a-zA-Z0-9_-]+$/.test(targetDbName)) {
    throw new Error(`Nama database tidak valid pada DATABASE_URL: "${targetDbName}"`);
  }

  // 1. Khusus PostgreSQL lokal, buat DB target otomatis bila belum tersedia.
  // Pada managed cloud DB (Supabase/Neon/Render), database target sudah disediakan otomatis.
  if (isLocal) {
    const adminUrl = new URL(databaseUrl);
    adminUrl.pathname = "/postgres";

    const adminClient = new Client({ connectionString: adminUrl.toString() });
    try {
      await adminClient.connect();
      const existsResult = await adminClient.query<{ datname: string }>(
        "SELECT datname FROM pg_database WHERE datname = $1",
        [targetDbName]
      );

      if (existsResult.rowCount === 0) {
        await adminClient.query(`CREATE DATABASE "${targetDbName}"`);
        console.log(`[db:init] Database "${targetDbName}" berhasil dibuat di PostgreSQL.`);
      } else {
        console.log(`[db:init] Database "${targetDbName}" sudah tersedia.`);
      }
    } finally {
      await adminClient.end();
    }
  } else {
    console.log(`[db:init] Mode Cloud PostgreSQL (${host}/${targetDbName}) terdeteksi — melewati CREATE DATABASE.`);
  }

  // 2. Jalankan db/schema.sql pada database target
  const schemaPath = path.resolve(__dirname, "../db/schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf-8");

  const targetUrl = new URL(databaseUrl);
  if (useRemoteSsl) {
    targetUrl.searchParams.delete("sslmode");
  }

  const targetClient = new Client({
    connectionString: targetUrl.toString(),
    ...(useRemoteSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  try {
    await targetClient.connect();
    await targetClient.query(schemaSql);
    console.log(`[db:init] Skema db/schema.sql berhasil diterapkan ke "${targetDbName}".`);
  } finally {
    await targetClient.end();
  }
}

initDatabase()
  .then(() => {
    console.log("[db:init] Selesai.");
    process.exit(0);
  })
  .catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[db:init] Gagal inisialisasi database: ${message}`);
    process.exit(1);
  });
