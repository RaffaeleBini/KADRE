/**
 * Aplica server/schema.sql a la base de datos de DATABASE_URL.
 * Uso: `npm run db:migrate` (lee DATABASE_URL del entorno o de .env.local).
 */
import { readFileSync } from 'node:fs';
import { getPool } from './db.js';

export const SCHEMA_SQL = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

export async function migrate(): Promise<void> {
  await getPool().query(SCHEMA_SQL);
}
