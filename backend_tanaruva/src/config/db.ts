import {
  Pool,
  types,
  type PoolClient,
  type QueryResult,
  type QueryResultRow,
} from "pg";
import { env } from "./env";
import { logger } from "./logger";

// Pertahankan tipe PostgreSQL DATE (OID 1082) sebagai string 'YYYY-MM-DD' murni
// agar tanggal panen/tanam tidak bergeser -1 hari akibat konversi UTC+7 -> ISO UTC.
types.setTypeParser(types.builtins.DATE, (val: string) => val);

/**
 * Normalisasi konfigurasi koneksi PostgreSQL agar kompatibel dengan database lokal
 * maupun managed cloud PostgreSQL (Supabase Pooler, Neon, Render Postgres) berbasis TLS/SSL.
 */
export function buildPgConnectionConfig(rawUrl: string): {
  connectionString: string;
  ssl?: { rejectUnauthorized: false };
} {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";
    const sslMode = parsed.searchParams.get("sslmode")?.toLowerCase();

    if (!isLocal && sslMode !== "disable") {
      parsed.searchParams.delete("sslmode");
      return {
        connectionString: parsed.toString(),
        ssl: { rejectUnauthorized: false },
      };
    }
  } catch {
    // Biarkan pg menangani URL apa adanya jika gagal di-parse
  }

  return { connectionString: rawUrl };
}

/**
 * PostgreSQL Connection Pool (pg.Pool)
 * Seluruh query menggunakan placeholder parameterized ($1, $2, ...) anti SQL Injection.
 */
export const pool = new Pool({
  ...buildPgConnectionConfig(env.DATABASE_URL),
  max: env.DB_POOL_MAX,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

pool.on("error", (err) => {
  logger.error({ err }, "Kesalahan tak terduga pada koneksi idle PostgreSQL pool");
});

/**
 * Eksekusi query parameterized tunggal pada pool.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: readonly unknown[] = []
): Promise<QueryResult<T>> {
  return pool.query<T>(text, [...params]);
}

/**
 * Eksekusi rangkaian operasi atomik dalam satu transaksi PostgreSQL
 * (BEGIN -> callback -> COMMIT, atau otomatis ROLLBACK jika terjadi error).
 */
export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Pemeriksaan kesehatan koneksi database untuk endpoint GET /health.
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await pool.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}

/**
 * Menutup seluruh koneksi pool secara sopan saat SIGTERM/SIGINT.
 */
export async function closeDatabasePool(): Promise<void> {
  await pool.end();
}
