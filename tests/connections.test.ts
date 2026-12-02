/**
 * Fase 8.3: página «Conexiones» (estado de GitHub, renovación del token, plataforma preferida,
 * desconexión). PostgreSQL real; GitHub simulado sustituyendo `fetch`.
 */
import { createHash } from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import connections from '../api/connections';
import disconnect from '../api/connections/github/disconnect';
import { decrypt, encrypt } from '../server/crypto';
import { getPool } from '../server/db';
import { startTestDatabase } from './helpers/pg';

const ORIGIN = 'https://kadre.test';
let db: Awaited<ReturnType<typeof startTestDatabase>>;

beforeAll(async () => {
  db = await startTestDatabase(54334);
}, 60_000);
afterAll(() => db.stop());
beforeEach(async () => {
  process.env.DATABASE_URL = db.url;
  process.env.GITHUB_APP_CLIENT_ID = 'Iv-test';
  process.env.GITHUB_APP_CLIENT_SECRET = 'secret-test';
  process.env.TOKEN_ENCRYPTION_KEY = Buffer.alloc(32, 9).toString('base64');
  process.env.GITHUB_APP_SLUG = 'kadre-test-app';
  await getPool().query('TRUNCATE invites, sessions, github_tokens, users RESTART IDENTITY CASCADE');
});
afterEach(() => vi.unstubAllGlobals());

/** Usuario con sesión y tokens; `expiresInMs` negativo = token de acceso caducado. */
async function userWithSession(expiresInMs = 3600_000, refreshExpiresInMs = 30 * 86400_000) {
  const pool = getPool();
  const { rows } = await pool.query("INSERT INTO users (github_id, login) VALUES (77, 'corsista') RETURNING id");
  const id = Number(rows[0].id);
  await pool.query(
    'INSERT INTO github_tokens (user_id, access_token_enc, access_expires_at, refresh_token_enc, refresh_expires_at) VALUES ($1, $2, $3, $4, $5)',
    [id, encrypt('ghu_viejo'), new Date(Date.now() + expiresInMs), encrypt('ghr_viejo'), new Date(Date.now() + refreshExpiresInMs)]
  );
  const session = 'sesion-de-prueba';
  await pool.query("INSERT INTO sessions (id_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 day')", [
    createHash('sha256').update(session).digest('hex'),
    id,
  ]);
  return { id, session };
}

type Call = { url: string; method: string; auth: string | null; body: any };
function fakeGitHub(opts: { refreshOk?: boolean; revokeStatus?: number; installations401?: boolean } = {}) {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', async (input: string | URL, init: RequestInit = {}) => {
    const url = String(input);
    const auth = new Headers(init.headers).get('authorization');
    calls.push({ url, method: init.method ?? 'GET', auth, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (url === 'https://github.com/login/oauth/access_token') {
      return opts.refreshOk === false
        ? Response.json({ error: 'bad_refresh_token' })
        : Response.json({ access_token: 'ghu_nuevo', expires_in: 28800, refresh_token: 'ghr_nuevo', refresh_token_expires_in: 15897600 });
    }
    if (url.startsWith('https://api.github.com/user/installations?')) {
      if (opts.installations401) return new Response('{}', { status: 401 });
      return Response.json({
        installations: [{ id: 5, account: { login: 'corsista' }, repository_selection: 'selected', html_url: 'https://github.com/settings/installations/5' }],
      });
    }
    if (url.startsWith('https://api.github.com/user/installations/5/repositories')) return Response.json({ total_count: 3, repositories: [] });
    if (url === 'https://api.github.com/applications/Iv-test/grant') return new Response(null, { status: opts.revokeStatus ?? 204 });
    return new Response('no simulado', { status: 500 });
  });
  return calls;
}

const req = (path: string, session: string | null, init: RequestInit = {}) => {
  const headers = new Headers(init.headers);
  if (session) headers.set('cookie', `kadre_session=${session}`);
  return new Request(ORIGIN + path, { ...init, headers });
};

describe('GET /api/connections', () => {
  it('sin sesión: 401', async () => {
    expect((await connections.fetch(req('/api/connections', null))).status).toBe(401);
  });
  it('con token vigente: instalaciones con número de repositorios, enlace de instalación, sin renovar', async () => {
    const { session } = await userWithSession();
    const calls = fakeGitHub();
    const body = await (await connections.fetch(req('/api/connections', session))).json();
    expect(body).toEqual({
      github: {
        login: 'corsista',
        avatarUrl: null,
        tokenValid: true,
        installations: [{ id: 5, account: 'corsista', repositorySelection: 'selected', repositoryCount: 3, settingsUrl: 'https://github.com/settings/installations/5' }],
        installUrl: 'https://github.com/apps/kadre-test-app/installations/new',
      },
      preferredPlatform: null,
    });
    expect(calls.some((c) => c.url.includes('access_token'))).toBe(false);
    expect(calls[0].auth).toBe('Bearer ghu_viejo');
    expect(JSON.stringify(body)).not.toMatch(/ghu_|ghr_/);
  });
  it('token caducado: se renueva, se guarda cifrado y se usa el nuevo', async () => {
    const { id, session } = await userWithSession(-1000);
    const calls = fakeGitHub();
    const body = await (await connections.fetch(req('/api/connections', session))).json();
    expect(body.github.tokenValid).toBe(true);
    const refresh = calls.find((c) => c.url.includes('access_token'))!;
    expect(refresh.body).toMatchObject({ grant_type: 'refresh_token', refresh_token: 'ghr_viejo', client_id: 'Iv-test' });
    expect(calls.find((c) => c.url.includes('/user/installations?'))!.auth).toBe('Bearer ghu_nuevo');
    const { rows } = await getPool().query('SELECT access_token_enc, refresh_token_enc, access_expires_at > now() AS valid FROM github_tokens WHERE user_id = $1', [id]);
    expect(decrypt(rows[0].access_token_enc)).toBe('ghu_nuevo');
    expect(decrypt(rows[0].refresh_token_enc)).toBe('ghr_nuevo');
    expect(rows[0].valid).toBe(true);
  });
  it('a punto de caducar (menos de 5 min): también se renueva', async () => {
    const { session } = await userWithSession(60_000);
    const calls = fakeGitHub();
    await connections.fetch(req('/api/connections', session));
    expect(calls.some((c) => c.url.includes('access_token'))).toBe(true);
  });
  it('renovación rechazada o refresh caducado: tokenValid false (hay que volver a entrar)', async () => {
    const a = await userWithSession(-1000);
    fakeGitHub({ refreshOk: false });
    expect((await (await connections.fetch(req('/api/connections', a.session))).json()).github.tokenValid).toBe(false);
    await getPool().query('TRUNCATE sessions, github_tokens, users RESTART IDENTITY CASCADE');
    const b = await userWithSession(-1000, -1000);
    const calls = fakeGitHub();
    expect((await (await connections.fetch(req('/api/connections', b.session))).json()).github.tokenValid).toBe(false);
    expect(calls).toHaveLength(0);
  });
  it('GitHub rechaza el token (revocado desde GitHub): tokenValid false', async () => {
    const { session } = await userWithSession();
    fakeGitHub({ installations401: true });
    expect((await (await connections.fetch(req('/api/connections', session))).json()).github.tokenValid).toBe(false);
  });
});

describe('PUT /api/connections (plataforma preferida)', () => {
  const put = (session: string, body: unknown, origin = ORIGIN) =>
    connections.fetch(req('/api/connections', session, { method: 'PUT', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) }));

  it('guarda, cambia y borra; rechaza valores desconocidos y otro origen', async () => {
    const { id, session } = await userWithSession();
    expect((await put(session, { preferredPlatform: 'netlify' })).status).toBe(200);
    expect((await put(session, { preferredPlatform: 'heroku' })).status).toBe(400);
    expect((await put(session, { preferredPlatform: '__proto__' })).status).toBe(400);
    expect((await put(session, { preferredPlatform: 'vercel' }, 'https://evil.test')).status).toBe(403);
    let { rows } = await getPool().query('SELECT preferred_platform FROM users WHERE id = $1', [id]);
    expect(rows[0].preferred_platform).toBe('netlify');
    fakeGitHub();
    expect((await (await connections.fetch(req('/api/connections', session))).json()).preferredPlatform).toBe('netlify');
    await put(session, { preferredPlatform: null });
    ({ rows } = await getPool().query('SELECT preferred_platform FROM users WHERE id = $1', [id]));
    expect(rows[0].preferred_platform).toBeNull();
  });
});

describe('POST /api/connections/github/disconnect', () => {
  const post = (session: string | null, origin = ORIGIN) =>
    disconnect.fetch(req('/api/connections/github/disconnect', session, { method: 'POST', headers: { origin } }));

  it('revoca en GitHub con las credenciales de la app, borra tokens y sesiones y la cookie', async () => {
    const { id, session } = await userWithSession();
    const calls = fakeGitHub();
    const res = await post(session);
    expect(res.status).toBe(200);
    expect(res.headers.get('set-cookie')).toMatch(/kadre_session=;.*Max-Age=0/);
    const revoke = calls.find((c) => c.url.endsWith('/grant'))!;
    expect(revoke.method).toBe('DELETE');
    expect(revoke.auth).toBe(`Basic ${Buffer.from('Iv-test:secret-test').toString('base64')}`);
    expect(revoke.body).toEqual({ access_token: 'ghu_viejo' });
    const { rows } = await getPool().query('SELECT (SELECT count(*) FROM github_tokens WHERE user_id = $1)::int AS t, (SELECT count(*) FROM sessions WHERE user_id = $1)::int AS s, (SELECT count(*) FROM users)::int AS u', [id]);
    expect(rows[0]).toEqual({ t: 0, s: 0, u: 1 }); // el usuario queda (sus invitaciones y preferencias)
  });
  it('si GitHub falla al revocar: 502 y no se borra nada', async () => {
    const { session } = await userWithSession();
    fakeGitHub({ revokeStatus: 500 });
    expect((await post(session)).status).toBe(502);
    const { rows } = await getPool().query('SELECT (SELECT count(*) FROM github_tokens)::int AS t, (SELECT count(*) FROM sessions)::int AS s');
    expect(rows[0]).toEqual({ t: 1, s: 1 });
  });
  it('sin sesión 401; otro origen 403', async () => {
    expect((await post(null)).status).toBe(401);
    const { session } = await userWithSession();
    expect((await post(session, 'https://evil.test')).status).toBe(403);
  });
});
