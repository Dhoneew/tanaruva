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
 * PostgreSQL Connection Pool (pg.Pool)
 * Seluruh query menggunakan placeholder parameterized ($1, $2, ...) anti SQL Injection.
 */
export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.DB_POOL_MAX,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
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
