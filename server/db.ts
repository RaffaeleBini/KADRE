/**
 * Acceso a PostgreSQL (Neon en producción, embedded-postgres en los tests).
 * Un único pool por instancia de la función: Vercel reutiliza la instancia entre peticiones.
 */
import pg from 'pg';

let pool: pg.Pool | null = null;
let poolUrl: string | undefined;

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super('DATABASE_URL no está definida');
  }
}

export function getPool(): pg.Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new DatabaseNotConfiguredError();
  // si cambia la URL (tests con bases distintas) se crea un pool nuevo
  if (!pool || poolUrl !== url) {
    void pool?.end();
    pool = new pg.Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10_000 });
    poolUrl = url;
  }
  return pool;
}

export async function closePool(): Promise<void> {
  const p = pool;
  pool = null;
  poolUrl = undefined;
  await p?.end();
}
