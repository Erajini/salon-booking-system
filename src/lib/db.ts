import { Pool, types } from "pg";

// RETURNN NUMERIC (price) as a JS number instead of a string
types.setTypeParser(1700, (v) => parseFloat(v));

const connectionString = process.env.DATABASE_URL;

// Re  use one pool across hot reloads in development
const globalForPool = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForPool.pgPool ??
  new Pool({
    connectionString,
    ssl: connectionString?.includes("localhost") ? false : { rejectUnauthorized: false },
    max: 5,
  });

if (process.env.NODE_ENV !== "production") globalForPool.pgPool = pool;

export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []) {
  const result = await pool.query(text, params);
  return result.rows as T[];
}

export async function queryOne<T = Record<string, unknown>>(text: string, params: unknown[] = []) {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}
