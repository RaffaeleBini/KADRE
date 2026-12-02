/**
 * Fase 8.4: «Publicar en GitHub» (start → blob → finish). PostgreSQL real; GitHub simulado.
 * Lo importante: el force solo sobre un repo creado por la misma publicación del mismo usuario.
 */
import { createHash } from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import blob from '../api/publish/blob';
import finish from '../api/publish/finish';
import start from '../api/publish/start';
import { encrypt } from '../server/crypto';
import { getPool } from '../server/db';
import { isValidBranch, isValidPath, isValidRepoName } from '../server/publish';
import { startTestDatabase } from './helpers/pg';

const ORIGIN = 'https://kadre.test';
const SHA = (n: number) => String(n).padStart(40, 'a');
let db: Awaited<ReturnType<typeof startTestDatabase>>;

beforeAll(async () => {
  db = await startTestDatabase(54335);
}, 60_000);
afterAll(() => db.stop());
beforeEach(async () => {
  process.env.DATABASE_URL = db.url;
  process.env.GITHUB_APP_CLIENT_ID = 'Iv-test';
  process.env.GITHUB_APP_CLIENT_SECRET = 'secret-test';
  process.env.TOKEN_ENCRYPTION_KEY = Buffer.alloc(32, 3).toString('base64');
  await getPool().query('TRUNCATE invites, sessions, github_tokens, publications, users RESTART IDENTITY CASCADE');
});
afterEach(() => vi.unstubAllGlobals());

async function userWithSession(login: string, githubId: number) {
  const pool = getPool();
  const { rows } = await pool.query('INSERT INTO users (github_id, login) VALUES ($1, $2) RETURNING id', [githubId, login]);
  const id = Number(rows[0].id);
  await pool.query('INSERT INTO github_tokens (user_id, access_token_enc, access_expires_at) VALUES ($1, $2, $3)', [
    id,
    encrypt(`ghu_${login}`),
    new Date(Date.now() + 3600_000),
  ]);
  const session = `sesion-${login}`;
  await pool.query("INSERT INTO sessions (id_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 day')", [
    createHash('sha256').update(session).digest('hex'),
    id,
  ]);
  return { id, session };
}

type Call = { url: string; method: string; auth: string | null; body: any };
function fakeGitHub(opts: { create?: number; createBody?: unknown } = {}) {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', async (input: string | URL, init: RequestInit = {}) => {
    const url = String(input);
    const method = init.method ?? 'GET';
    calls.push({ url, method, auth: new Headers(init.headers).get('authorization'), body: init.body ? JSON.parse(String(init.body)) : undefined });
    const path = url.replace('https://api.github.com', '');
    if (path === '/user/repos' && method === 'POST') {
      const status = opts.create ?? 201;
      if (status !== 201) return Response.json(opts.createBody ?? { message: 'error' }, { status });
      const name = JSON.parse(String(init.body)).name;
      return Response.json({ name, owner: { login: 'corsista' }, default_branch: 'main', html_url: `https://github.com/corsista/${name}` }, { status: 201 });
    }
    if (path.endsWith('/git/blobs')) return Response.json({ sha: SHA(7) }, { status: 201 });
    if (path.endsWith('/git/trees')) return Response.json({ sha: SHA(1) }, { status: 201 });
    if (path.endsWith('/git/commits')) return Response.json({ sha: SHA(2) }, { status: 201 });
    if (/\/git\/refs\/heads\//.test(path) && method === 'PATCH') return Response.json({}, { status: 200 });
    if (path.endsWith('/git/refs') && method === 'POST') return Response.json({}, { status: 201 });
    if (/\/git\/refs\/heads\//.test(path) && method === 'DELETE') return new Response(null, { status: 204 });
    if (/^\/repos\/[^/]+\/[^/]+$/.test(path) && method === 'PATCH') return Response.json({}, { status: 200 });
    return new Response('no simulado', { status: 500 });
  });
  return calls;
}

const post = (handler: { fetch(r: Request): Promise<Response> }, path: string, session: string | null, body: unknown, origin = ORIGIN) => {
  const headers = new Headers({ origin, 'content-type': 'application/json' });
  if (session) headers.set('cookie', `kadre_session=${session}`);
  return handler.fetch(new Request(ORIGIN + path, { method: 'POST', headers, body: JSON.stringify(body) }));
};
const FILES = [
  { path: 'package.json', content: '{}' },
  { path: 'exportar-github.sh', content: '#!/bin/sh' },
  { path: '.github/workflows/deploy.yml', content: 'name: CI' },
];

describe('validaciones', () => {
  it('nombres de repositorio, ramas y rutas', () => {
    for (const ok of ['mi-web', 'Mi_Web.2', 'a']) expect(isValidRepoName(ok), ok).toBe(true);
    for (const bad of ['', '.', '..', 'mi web', 'x'.repeat(101), 'repo.git', 'a/b']) expect(isValidRepoName(bad), bad).toBe(false);
    for (const ok of ['main', 'feature/web', 'v1.0']) expect(isValidBranch(ok), ok).toBe(true);
    for (const bad of ['', 'a..b', '/main', 'main/', 'a b', 'x.lock', '.hidden']) expect(isValidBranch(bad), bad).toBe(false);
    for (const ok of ['README.md', 'src/site/Hero.tsx', '.github/workflows/deploy.yml']) expect(isValidPath(ok), ok).toBe(true);
    for (const bad of ['', '/etc/passwd', '../x', 'a/../b', '.git/config', 'a/.GIT/x', 'a//b', 'a\\b']) expect(isValidPath(bad), bad).toBe(false);
  });
});

describe('start', () => {
  it('crea el repo con el token del usuario y registra la publicación', async () => {
    const { session } = await userWithSession('corsista', 1);
    const calls = fakeGitHub();
    const res = await post(start, '/api/publish/start', session, { repoName: 'mi-web', visibility: 'public', description: 'Sitio' });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 1, owner: 'corsista', repo: 'mi-web', defaultBranch: 'main', htmlUrl: 'https://github.com/corsista/mi-web' });
    expect(calls[0]).toMatchObject({ method: 'POST', auth: 'Bearer ghu_corsista', body: { name: 'mi-web', private: false, auto_init: true } });
    const { rows } = await getPool().query('SELECT status FROM publications');
    expect(rows[0].status).toBe('created');
  });
  it('visibilidad desconocida → privado', async () => {
    const { session } = await userWithSession('corsista', 1);
    const calls = fakeGitHub();
    await post(start, '/api/publish/start', session, { repoName: 'mi-web', visibility: 'raro' });
    expect(calls[0].body.private).toBe(true);
  });
  it('repo existente → 409 repo-exists; app no instalada → 403; nombre inválido → 400 sin llamar a GitHub', async () => {
    const { session } = await userWithSession('corsista', 1);
    fakeGitHub({ create: 422, createBody: { message: 'Repository creation failed.', errors: [{ message: 'name already exists on this account' }] } });
    let res = await post(start, '/api/publish/start', session, { repoName: 'mi-web' });
    expect([res.status, (await res.json()).error]).toEqual([409, 'repo-exists']);
    fakeGitHub({ create: 403 });
    res = await post(start, '/api/publish/start', session, { repoName: 'mi-web' });
    expect([res.status, (await res.json()).error]).toEqual([403, 'app-not-installed']);
    const calls = fakeGitHub();
    res = await post(start, '/api/publish/start', session, { repoName: '../x' });
    expect([res.status, (await res.json()).error]).toEqual([400, 'invalid-repo']);
    expect(calls).toHaveLength(0);
    expect((await getPool().query('SELECT count(*)::int n FROM publications')).rows[0].n).toBe(0);
  });
  it('sin sesión 401, otro origen 403, token caducado sin refresh → github-reconnect', async () => {
    fakeGitHub();
    expect((await post(start, '/api/publish/start', null, { repoName: 'x' })).status).toBe(401);
    const { id, session } = await userWithSession('corsista', 1);
    expect((await post(start, '/api/publish/start', session, { repoName: 'x' }, 'https://evil.test')).status).toBe(403);
    await getPool().query("UPDATE github_tokens SET access_expires_at = now() - interval '1 minute' WHERE user_id = $1", [id]);
    const res = await post(start, '/api/publish/start', session, { repoName: 'x' });
    expect([res.status, (await res.json()).error]).toEqual([401, 'github-reconnect']);
  });
});

describe('blob y finish', () => {
  async function started(login = 'corsista', githubId = 1) {
    const u = await userWithSession(login, githubId);
    fakeGitHub();
    const pub = await (await post(start, '/api/publish/start', u.session, { repoName: 'mi-web' })).json();
    return { ...u, pub };
  }

  it('flujo completo en la rama inicial: un commit sin padres y la rama movida con force', async () => {
    const { session, pub } = await started();
    const calls = fakeGitHub();
    const b = await (await post(blob, '/api/publish/blob', session, { publicationId: pub.id, content: 'aGVsbG8=' })).json();
    expect(b).toEqual({ sha: SHA(7) });
    const res = await post(finish, '/api/publish/finish', session, {
      publicationId: pub.id,
      branch: 'main',
      message: 'Sitio inicial generado con KADRE',
      files: FILES,
      blobs: [{ path: 'public/assets/portada.jpg', sha: b.sha }],
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ htmlUrl: 'https://github.com/corsista/mi-web', branch: 'main', commitSha: SHA(2) });
    const tree = calls.find((c) => c.url.endsWith('/git/trees'))!.body.tree;
    expect(tree).toContainEqual({ path: 'exportar-github.sh', mode: '100755', type: 'blob', content: '#!/bin/sh' });
    expect(tree).toContainEqual({ path: 'public/assets/portada.jpg', mode: '100644', type: 'blob', sha: SHA(7) });
    expect(calls.find((c) => c.url.endsWith('/git/commits'))!.body).toMatchObject({ parents: [], tree: SHA(1) });
    expect(calls.find((c) => c.method === 'PATCH')!).toMatchObject({ url: expect.stringContaining('/git/refs/heads/main'), body: { sha: SHA(2), force: true } });
    expect((await getPool().query('SELECT status, commit_sha FROM publications')).rows[0]).toEqual({ status: 'done', commit_sha: SHA(2) });
  });

  it('otra rama: se crea, pasa a ser la principal y se borra la inicial', async () => {
    const { session, pub } = await started();
    const calls = fakeGitHub();
    await post(finish, '/api/publish/finish', session, { publicationId: pub.id, branch: 'web', files: FILES, blobs: [] });
    expect(calls.map((c) => `${c.method} ${c.url.replace('https://api.github.com/repos/corsista/mi-web', '')}`).slice(2)).toEqual([
      'POST /git/refs',
      'PATCH ',
      'DELETE /git/refs/heads/main',
    ]);
    expect(calls.find((c) => c.method === 'PATCH')!.body).toEqual({ default_branch: 'web' });
    expect(calls.some((c) => c.body?.force)).toBe(false);
  });

  it('una publicación terminada no se puede volver a usar (ni blob ni finish)', async () => {
    const { session, pub } = await started();
    fakeGitHub();
    await post(finish, '/api/publish/finish', session, { publicationId: pub.id, branch: 'main', files: FILES, blobs: [] });
    const calls = fakeGitHub();
    expect((await post(finish, '/api/publish/finish', session, { publicationId: pub.id, branch: 'main', files: FILES, blobs: [] })).status).toBe(404);
    expect((await post(blob, '/api/publish/blob', session, { publicationId: pub.id, content: 'aGk=' })).status).toBe(404);
    expect(calls).toHaveLength(0);
  });

  it('la publicación de otro usuario o caducada (más de 1 h) no sirve', async () => {
    const { pub } = await started('corsista', 1);
    const other = await userWithSession('intruso', 2);
    const calls = fakeGitHub();
    expect((await post(finish, '/api/publish/finish', other.session, { publicationId: pub.id, branch: 'main', files: FILES, blobs: [] })).status).toBe(404);
    expect((await post(blob, '/api/publish/blob', other.session, { publicationId: pub.id, content: 'aGk=' })).status).toBe(404);
    await getPool().query("UPDATE publications SET created_at = now() - interval '2 hours'");
    const owner = await getPool().query("SELECT 'sesion-corsista' AS s");
    expect((await post(finish, '/api/publish/finish', owner.rows[0].s, { publicationId: pub.id, branch: 'main', files: FILES, blobs: [] })).status).toBe(404);
    expect(calls).toHaveLength(0);
  });

  it('rutas peligrosas, duplicadas, sha raros o rama inválida → 400 sin tocar GitHub', async () => {
    const { session, pub } = await started();
    const calls = fakeGitHub();
    const bad = [
      { files: [{ path: '.git/config', content: 'x' }], blobs: [] },
      { files: [{ path: '../fuera', content: 'x' }], blobs: [] },
      { files: [{ path: '/abs', content: 'x' }], blobs: [] },
      { files: [FILES[0], FILES[0]], blobs: [] },
      { files: FILES, blobs: [{ path: 'package.json', sha: SHA(7) }] },
      { files: FILES, blobs: [{ path: 'img.jpg', sha: 'no-es-un-sha' }] },
      { files: [], blobs: [] },
      { files: [{ path: 'a', content: 1 }], blobs: [] },
    ];
    for (const b of bad) {
      expect((await post(finish, '/api/publish/finish', session, { publicationId: pub.id, branch: 'main', ...b })).status, JSON.stringify(b)).toBe(400);
    }
    expect((await post(finish, '/api/publish/finish', session, { publicationId: pub.id, branch: 'a..b', files: FILES, blobs: [] })).status).toBe(400);
    expect(calls).toHaveLength(0);
    expect((await getPool().query('SELECT status FROM publications')).rows[0].status).toBe('created');
  });

  it('blob: base64 inválido 400, demasiado grande 413', async () => {
    const { session, pub } = await started();
    fakeGitHub();
    expect((await post(blob, '/api/publish/blob', session, { publicationId: pub.id, content: 'no es base64!' })).status).toBe(400);
    expect((await post(blob, '/api/publish/blob', session, { publicationId: pub.id, content: 'A'.repeat(4_000_004) })).status).toBe(413);
  });
});
