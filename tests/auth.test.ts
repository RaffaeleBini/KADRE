/**
 * Fase 8.2: inicio de sesión con GitHub, invitaciones y sesiones.
 * PostgreSQL real; GitHub simulado sustituyendo `fetch` (no se llama a github.com).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import invites from '../api/admin/invites';
import start from '../api/auth/github';
import callback from '../api/auth/github/callback';
import logout from '../api/auth/logout';
import me from '../api/auth/me';
import { decrypt, encrypt } from '../server/crypto';
import { getPool } from '../server/db';
import { startTestDatabase } from './helpers/pg';

const ORIGIN = 'https://kadre.test';
let db: Awaited<ReturnType<typeof startTestDatabase>>;

beforeAll(async () => {
  db = await startTestDatabase(54333);
}, 60_000);
afterAll(() => db.stop());

beforeEach(async () => {
  process.env.DATABASE_URL = db.url;
  process.env.GITHUB_APP_CLIENT_ID = 'Iv-test';
  process.env.GITHUB_APP_CLIENT_SECRET = 'secret-test';
  process.env.TOKEN_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
  process.env.ADMIN_GITHUB_LOGINS = 'ProfeAdmin';
  await getPool().query('TRUNCATE invites, sessions, github_tokens, users RESTART IDENTITY CASCADE');
});
afterEach(() => vi.unstubAllGlobals());

/** GitHub simulado: canje del código y GET /user. */
function fakeGitHub(login: string, id = 1000) {
  const calls: { url: string; body?: unknown }[] = [];
  vi.stubGlobal('fetch', async (input: string | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    if (url === 'https://github.com/login/oauth/access_token') {
      return Response.json({ access_token: `ghu_${login}`, expires_in: 28800, refresh_token: `ghr_${login}`, refresh_token_expires_in: 15897600 });
    }
    if (url === 'https://api.github.com/user') {
      return Response.json({ id, login, name: `Nombre ${login}`, avatar_url: `https://avatars.test/${id}` });
    }
    return new Response('no simulado', { status: 500 });
  });
  return calls;
}

const req = (path: string, init: RequestInit & { cookies?: Record<string, string> } = {}) => {
  const headers = new Headers(init.headers);
  if (init.cookies) headers.set('cookie', Object.entries(init.cookies).map(([k, v]) => `${k}=${v}`).join('; '));
  return new Request(ORIGIN + path, { ...init, headers });
};
const setCookies = (res: Response) =>
  Object.fromEntries(res.headers.getSetCookie().map((c) => [c.split('=')[0], c]));
const cookieValue = (header: string) => decodeURIComponent(header.split(';')[0].split('=').slice(1).join('='));

/** Recorre el flujo completo y devuelve la respuesta del callback. */
async function login(as: string, id?: number) {
  fakeGitHub(as, id);
  const res = start.fetch(req('/api/auth/github'));
  const location = new URL(res.headers.get('location')!);
  const state = location.searchParams.get('state')!;
  return callback.fetch(req(`/api/auth/github/callback?code=abc&state=${state}`, { cookies: { kadre_oauth_state: state } }));
}
async function sessionOf(as: string, id?: number) {
  const res = await login(as, id);
  return cookieValue(setCookies(res).kadre_session);
}

describe('cifrado de tokens', () => {
  it('ida y vuelta, y cada cifrado es distinto (IV aleatorio)', () => {
    const a = encrypt('ghu_secreto');
    expect(a).not.toContain('ghu_secreto');
    expect(a).not.toBe(encrypt('ghu_secreto'));
    expect(decrypt(a)).toBe('ghu_secreto');
  });
  it('un cifrado manipulado no se descifra', () => {
    const [v, iv, tag, data] = encrypt('ghu_secreto').split('.');
    const flipped = data[0] === 'A' ? 'B' + data.slice(1) : 'A' + data.slice(1);
    expect(() => decrypt([v, iv, tag, flipped].join('.'))).toThrow();
  });
  it('sin clave válida falla', () => {
    process.env.TOKEN_ENCRYPTION_KEY = 'corta';
    expect(() => encrypt('x')).toThrow(/TOKEN_ENCRYPTION_KEY/);
  });
});

describe('inicio del login', () => {
  it('redirige a GitHub con client_id, redirect_uri del mismo origen y state en cookie', () => {
    const res = start.fetch(req('/api/auth/github'));
    expect(res.status).toBe(302);
    const loc = new URL(res.headers.get('location')!);
    expect(loc.origin + loc.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(loc.searchParams.get('client_id')).toBe('Iv-test');
    expect(loc.searchParams.get('redirect_uri')).toBe(`${ORIGIN}/api/auth/github/callback`);
    const c = setCookies(res).kadre_oauth_state;
    expect(cookieValue(c)).toBe(loc.searchParams.get('state'));
    expect(c).toMatch(/HttpOnly/);
    expect(c).toMatch(/SameSite=Lax/);
    expect(c).toMatch(/Secure/);
  });
  it('sin configuración no manda a GitHub', () => {
    delete process.env.GITHUB_APP_CLIENT_SECRET;
    const res = start.fetch(req('/api/auth/github'));
    expect(res.headers.get('location')).toBe('/?login=unavailable');
  });
});

describe('callback', () => {
  it('state distinto del de la cookie: error y GitHub no se llama', async () => {
    const calls = fakeGitHub('profeadmin');
    const res = await callback.fetch(req('/api/auth/github/callback?code=abc&state=x', { cookies: { kadre_oauth_state: 'y' } }));
    expect(res.headers.get('location')).toBe('/?login=error');
    expect(calls).toHaveLength(0);
  });
  it('sin cookie de state: error', async () => {
    fakeGitHub('profeadmin');
    const res = await callback.fetch(req('/api/auth/github/callback?code=abc&state=x'));
    expect(res.headers.get('location')).toBe('/?login=error');
  });
  it('el usuario cancela en GitHub: cancelled', async () => {
    const res = await callback.fetch(req('/api/auth/github/callback?error=access_denied&state=s', { cookies: { kadre_oauth_state: 's' } }));
    expect(res.headers.get('location')).toBe('/?login=cancelled');
  });
  it('no invitado: no se guarda nada y no hay sesión', async () => {
    const res = await login('desconocido');
    expect(res.headers.get('location')).toBe('/?login=not-invited&as=desconocido');
    expect(setCookies(res).kadre_session).toBeUndefined();
    const { rows } = await getPool().query('SELECT (SELECT count(*) FROM users)::int AS u, (SELECT count(*) FROM github_tokens)::int AS t');
    expect(rows[0]).toEqual({ u: 0, t: 0 });
  });
  it('administrador (sin invitación, mayúsculas indiferentes): sesión y tokens cifrados', async () => {
    const res = await login('profeadmin');
    expect(res.headers.get('location')).toBe('/?login=ok');
    const c = setCookies(res);
    expect(c.kadre_session).toMatch(/HttpOnly.*SameSite=Lax.*Max-Age=2592000.*Secure/);
    expect(c.kadre_oauth_state).toMatch(/Max-Age=0/);
    const { rows } = await getPool().query('SELECT access_token_enc, refresh_token_enc FROM github_tokens');
    expect(rows[0].access_token_enc).not.toContain('ghu_');
    expect(decrypt(rows[0].access_token_enc)).toBe('ghu_profeadmin');
    expect(decrypt(rows[0].refresh_token_enc)).toBe('ghr_profeadmin');
    // en la base de datos la sesión está solo como hash
    const s = await getPool().query('SELECT id_hash FROM sessions');
    expect(s.rows[0].id_hash).not.toBe(cookieValue(c.kadre_session));
  });
  it('invitado: entra; un segundo login actualiza el usuario sin duplicarlo', async () => {
    await getPool().query("INSERT INTO invites (login) VALUES ('corsista-1')");
    expect((await login('Corsista-1', 7)).headers.get('location')).toBe('/?login=ok');
    expect((await login('Corsista-1', 7)).headers.get('location')).toBe('/?login=ok');
    const { rows } = await getPool().query('SELECT count(*)::int AS n FROM users');
    expect(rows[0].n).toBe(1);
  });
});

describe('me y logout', () => {
  it('sin sesión: user null, login disponible', async () => {
    const res = await me.fetch(req('/api/auth/me'));
    expect(await res.json()).toEqual({ user: null, loginAvailable: true });
  });
  it('sin configuración: loginAvailable false', async () => {
    delete process.env.TOKEN_ENCRYPTION_KEY;
    expect(await (await me.fetch(req('/api/auth/me'))).json()).toEqual({ user: null, loginAvailable: false });
  });
  it('con sesión: datos públicos del usuario, sin tokens', async () => {
    const session = await sessionOf('profeadmin', 5);
    const body = await (await me.fetch(req('/api/auth/me', { cookies: { kadre_session: session } }))).json();
    expect(body.user).toEqual({ id: 1, login: 'profeadmin', name: 'Nombre profeadmin', avatarUrl: 'https://avatars.test/5', isAdmin: true, preferredPlatform: null });
    expect(JSON.stringify(body)).not.toMatch(/ghu_|ghr_/);
  });
  it('sesión caducada: no vale', async () => {
    const session = await sessionOf('profeadmin');
    await getPool().query("UPDATE sessions SET expires_at = now() - interval '1 second'");
    const body = await (await me.fetch(req('/api/auth/me', { cookies: { kadre_session: session } }))).json();
    expect(body.user).toBeNull();
  });
  it('logout: exige mismo origen, borra la sesión y la cookie', async () => {
    const session = await sessionOf('profeadmin');
    const cross = await logout.fetch(req('/api/auth/logout', { method: 'POST', headers: { origin: 'https://evil.test' }, cookies: { kadre_session: session } }));
    expect(cross.status).toBe(403);
    const res = await logout.fetch(req('/api/auth/logout', { method: 'POST', headers: { origin: ORIGIN }, cookies: { kadre_session: session } }));
    expect(res.status).toBe(200);
    expect(setCookies(res).kadre_session).toMatch(/Max-Age=0/);
    const body = await (await me.fetch(req('/api/auth/me', { cookies: { kadre_session: session } }))).json();
    expect(body.user).toBeNull();
  });
});

describe('invitaciones (admin)', () => {
  const call = (method: string, session: string, path = '/api/admin/invites', body?: unknown, origin = ORIGIN) =>
    invites.fetch(
      req(path, {
        method,
        headers: { origin, 'content-type': 'application/json' },
        cookies: { kadre_session: session },
        body: body ? JSON.stringify(body) : undefined,
      })
    );

  it('sin sesión 401; corsista 403', async () => {
    expect((await call('GET', 'nada')).status).toBe(401);
    await getPool().query("INSERT INTO invites (login) VALUES ('corsista')");
    const s = await sessionOf('corsista', 9);
    expect((await call('GET', s)).status).toBe(403);
  });
  it('el admin añade (normaliza @ y mayúsculas), lista y rechaza logins no válidos', async () => {
    const s = await sessionOf('profeadmin');
    expect((await call('POST', s, undefined, { login: '@Ana-Rossi', note: 'Grupo A' })).status).toBe(201);
    expect((await call('POST', s, undefined, { login: 'ana-rossi' })).status).toBe(201); // idempotente, conserva la nota
    for (const bad of ['', 'a b', '-ana', 'ana--rossi', 'x'.repeat(40), "o'neil"]) {
      expect((await call('POST', s, undefined, { login: bad })).status, bad).toBe(400);
    }
    const list = await (await call('GET', s)).json();
    expect(list.invites).toHaveLength(1);
    expect(list.invites[0]).toMatchObject({ login: 'ana-rossi', note: 'Grupo A', hasLoggedIn: false });
  });
  it('POST/DELETE desde otro origen: 403', async () => {
    const s = await sessionOf('profeadmin');
    expect((await call('POST', s, undefined, { login: 'ana' }, 'https://evil.test')).status).toBe(403);
    expect((await call('DELETE', s, '/api/admin/invites?login=ana', undefined, 'https://evil.test')).status).toBe(403);
  });
  it('quitar una invitación cierra al momento las sesiones de ese corsista', async () => {
    const admin = await sessionOf('profeadmin', 1);
    await call('POST', admin, undefined, { login: 'corsista' });
    const s = await sessionOf('Corsista', 2);
    expect((await (await me.fetch(req('/api/auth/me', { cookies: { kadre_session: s } }))).json()).user.login).toBe('Corsista');
    const del = await (await call('DELETE', admin, '/api/admin/invites?login=corsista')).json();
    expect(del).toEqual({ ok: true, removed: true, closedSessions: 1 });
    expect((await (await me.fetch(req('/api/auth/me', { cookies: { kadre_session: s } }))).json()).user).toBeNull();
    // y no puede volver a entrar
    expect((await login('Corsista', 2)).headers.get('location')).toBe('/?login=not-invited&as=Corsista');
  });
});
