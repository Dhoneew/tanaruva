import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { Client } from "pg";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function seedDatabase(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL belum diatur di berkas .env. Contoh: postgresql://postgres:PASSWORD@localhost:5432/tanaruva"
    );
  }

  const seedPath = path.resolve(__dirname, "../db/seed.sql");
  const seedSql = fs.readFileSync(seedPath, "utf-8");

  const parsedUrl = new URL(databaseUrl);
  const host = parsedUrl.hostname.toLowerCase();
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";
  const sslMode = parsedUrl.searchParams.get("sslmode")?.toLowerCase();
  const useRemoteSsl = !isLocal && sslMode !== "disable";
  if (useRemoteSsl) {
    parsedUrl.searchParams.delete("sslmode");
  }

  const client = new Client({
    connectionString: parsedUrl.toString(),
    ...(useRemoteSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  try {
    await client.connect();
    await client.query("BEGIN");
    await client.query(seedSql);

    // Pastikan seluruh akun demo memakai hash bcrypt asli yang valid untuk login uji coba
    const demoPasswordHash = await bcrypt.hash("Tanaruva123!", 10);
    await client.query(
      `UPDATE users
       SET password_hash = $1
       WHERE email IN (
         'pak.slamet@pujon.id',
         'budi.santoso@dau.id',
         'pengadaan@pangansejahtera.id',
         'pemantau@dtphp.malangkab.go.id'
       )`,
      [demoPasswordHash]
    );

    await client.query("COMMIT");

    const summary = await client.query<{
      kecamatan: string;
      komoditas: string;
      kuota: string;
      users: string;
      lahan: string;
      rencana: string;
      panen: string;
      kebutuhan: string;
      penawaran: string;
      pustaka: string;
    }>(`
      SELECT
        (SELECT COUNT(*) FROM kecamatan) AS kecamatan,
        (SELECT COUNT(*) FROM komoditas) AS komoditas,
        (SELECT COUNT(*) FROM kuota_komoditas) AS kuota,
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM lahan) AS lahan,
        (SELECT COUNT(*) FROM rencana_tanam) AS rencana,
        (SELECT COUNT(*) FROM panen) AS panen,
        (SELECT COUNT(*) FROM kebutuhan_serap) AS kebutuhan,
        (SELECT COUNT(*) FROM penawaran_mitra) AS penawaran,
        (SELECT COUNT(*) FROM pustaka_tani) AS pustaka
    `);

    console.log("[db:seed] Data awal Tanaruva berhasil dimuat:", summary.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
}

seedDatabase()
  .then(() => {
    console.log("[db:seed] Selesai. Kata sandi akun demo: Tanaruva123!");
    process.exit(0);
  })
  .catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[db:seed] Gagal mengisi data awal: ${message}`);
    process.exit(1);
  });
