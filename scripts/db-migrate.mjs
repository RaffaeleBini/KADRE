// Aplica server/schema.sql a la base de datos de DATABASE_URL (idempotente).
// Uso: npm run db:migrate   (DATABASE_URL del entorno o de .env.local)
import { readFileSync } from 'node:fs';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL (en el entorno o en .env.local).');
  process.exit(1);
}
const sql = readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8');
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query(sql);
  const { rows } = await client.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1"
  );
  console.log('Esquema aplicado. Tablas:', rows.map((r) => r.table_name).join(', '));
} finally {
  await client.end();
}
