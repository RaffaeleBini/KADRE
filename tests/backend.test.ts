/**
 * Backend de KADRE (Fase 8.1): esquema y /api/health contra un PostgreSQL real
 * (embedded-postgres, sin Docker), como la verificación de los sitios exportados.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import health from '../api/health';
import { closePool, getPool } from '../server/db';
import { migrate } from '../server/migrate';

type Embedded = { start(): Promise<void>; stop(): Promise<void>; initialise(): Promise<void>; createDatabase(n: string): Promise<void> };

let pgServer: Embedded;
let dataDir: string;
const PORT = 54331;

beforeAll(async () => {
  const { default: EmbeddedPostgres } = await import('embedded-postgres');
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kadre-backend-'));
  pgServer = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'kadre',
    password: 'kadre',
    port: PORT,
    persistent: false,
    onLog: () => {},
    onError: () => {},
  }) as Embedded;
  await pgServer.initialise();
  await pgServer.start();
  await pgServer.createDatabase('kadre_backend');
}, 60_000);

afterAll(async () => {
  await closePool();
  await pgServer?.stop();
  fs.rmSync(dataDir, { recursive: true, force: true });
});

const get = (method = 'GET') => health.fetch(new Request('http://localhost/api/health', { method }));

describe('/api/health', () => {
  it('sin DATABASE_URL responde 503 not-configured', async () => {
    delete process.env.DATABASE_URL;
    await closePool();
    const res = await get();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, database: 'not-configured' });
    expect(res.headers.get('cache-control')).toBe('no-store');
  });

  it('con la base de datos responde 200 ok', async () => {
    process.env.DATABASE_URL = `postgresql://kadre:kadre@127.0.0.1:${PORT}/kadre_backend`;
    const res = await get();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, database: 'ok' });
  });

  it('con una base de datos que no responde: 503 error, sin detalles', async () => {
    process.env.DATABASE_URL = `postgresql://kadre:kadre@127.0.0.1:1/nada`;
    const res = await get();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, database: 'error' });
    process.env.DATABASE_URL = `postgresql://kadre:kadre@127.0.0.1:${PORT}/kadre_backend`;
  });

  it('otros métodos: 405', async () => {
    expect((await get('POST')).status).toBe(405);
  });
});

describe('esquema', () => {
  it('se aplica dos veces sin errores y crea las 4 tablas', async () => {
    process.env.DATABASE_URL = `postgresql://kadre:kadre@127.0.0.1:${PORT}/kadre_backend`;
    await migrate();
    await migrate();
    const { rows } = await getPool().query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1"
    );
    expect(rows.map((r) => r.table_name)).toEqual(['github_tokens', 'invites', 'sessions', 'users']);
  });

  it('las invitaciones solo aceptan logins en minúsculas', async () => {
    await expect(getPool().query("INSERT INTO invites (login) VALUES ('Corsista')")).rejects.toThrow(/check/i);
    await getPool().query("INSERT INTO invites (login) VALUES ('corsista')");
  });

  it('borrar un usuario borra sus sesiones y tokens', async () => {
    const pool = getPool();
    const { rows } = await pool.query(
      "INSERT INTO users (github_id, login) VALUES (42, 'corsista') RETURNING id"
    );
    const id = rows[0].id;
    await pool.query("INSERT INTO sessions (id_hash, user_id, expires_at) VALUES ('h', $1, now() + interval '1 day')", [id]);
    await pool.query("INSERT INTO github_tokens (user_id, access_token_enc) VALUES ($1, 'x')", [id]);
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    const left = await pool.query(
      'SELECT (SELECT count(*) FROM sessions)::int AS s, (SELECT count(*) FROM github_tokens)::int AS t'
    );
    expect(left.rows[0]).toEqual({ s: 0, t: 0 });
  });
});
