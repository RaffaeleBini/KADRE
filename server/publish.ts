/**
 * «Publicar en GitHub» en tres pasos (cada petición cabe en el límite de Vercel, ~4,5 MB):
 *  1. start  → crea el repositorio (auto_init: la Git Data API no escribe en un repo vacío)
 *  2. blob   → sube una imagen (base64) y devuelve su sha
 *  3. finish → árbol con los textos en línea + los sha de las imágenes, commit SIN padres y la
 *              rama movida con force: el repo queda con un único commit.
 * El force solo se aplica a un repositorio creado por esta misma publicación (tabla publications),
 * del mismo usuario y hace menos de una hora: un repositorio existente nunca se sobrescribe.
 */
import { getPool } from './db.js';
import { ghHeaders } from './github.js';

const API = 'https://api.github.com';
export const MAX_BLOB_BASE64 = 4_000_000; // ~3 MB de imagen
export const MAX_TEXT_BYTES = 3_500_000;
export const MAX_FILES = 300;
const PUBLICATION_TTL = "interval '1 hour'";

export class PublishError extends Error {
  constructor(
    public code: string,
    public status: number
  ) {
    super(code);
  }
}

/** Nombres de repositorio que acepta GitHub. */
export function isValidRepoName(name: string): boolean {
  return /^[A-Za-z0-9._-]{1,100}$/.test(name) && name !== '.' && name !== '..' && !/\.git$/i.test(name);
}

/** Ramas: sin espacios, `..`, `~^:?*[\`, sin empezar/terminar en `/` o `.`. */
export function isValidBranch(name: string): boolean {
  return (
    /^[A-Za-z0-9._/-]{1,100}$/.test(name) &&
    !name.includes('..') &&
    !name.includes('//') &&
    !/^[./]|[./]$/.test(name) &&
    !name.endsWith('.lock')
  );
}

/** Rutas relativas sin `..`, sin `.git/` y sin barra inicial. */
export function isValidPath(path: string): boolean {
  if (!path || path.length > 300 || path.startsWith('/') || path.includes('\\')) return false;
  return path.split('/').every((seg) => seg !== '' && seg !== '.' && seg !== '..' && seg.toLowerCase() !== '.git');
}

async function gh(token: string, method: string, path: string, body?: unknown) {
  const res = await fetch(API + path, {
    method,
    headers: { ...ghHeaders(token), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => null)) as Record<string, any> | null;
  return { status: res.status, ok: res.ok, json };
}

function fail(step: string, r: { status: number; json: Record<string, any> | null }): never {
  console.error(`[publish] ${step}: ${r.status}`, r.json?.message ?? '');
  if (r.status === 401) throw new PublishError('github-reconnect', 401);
  throw new PublishError('github-error', 502);
}

export interface Publication {
  id: number;
  owner: string;
  repo: string;
  defaultBranch: string;
  htmlUrl: string;
}

export async function startPublication(
  userId: number,
  token: string,
  input: { repoName: string; visibility: 'public' | 'private'; description: string }
): Promise<Publication> {
  const r = await gh(token, 'POST', '/user/repos', {
    name: input.repoName,
    private: input.visibility === 'private',
    description: input.description.slice(0, 300),
    auto_init: true,
  });
  if (r.status === 422) {
    const exists = JSON.stringify(r.json ?? {}).toLowerCase().includes('already exists');
    throw new PublishError(exists ? 'repo-exists' : 'invalid-repo', exists ? 409 : 400);
  }
  // sin la app instalada en la cuenta, GitHub responde «Resource not accessible by integration»
  if (r.status === 403 || r.status === 404) throw new PublishError('app-not-installed', 403);
  if (!r.ok || !r.json) fail('crear repositorio', r);
  const repo = r.json;
  const { rows } = await getPool().query<{ id: string }>(
    `INSERT INTO publications (user_id, owner, repo, default_branch, html_url) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [userId, repo.owner.login, repo.name, repo.default_branch, repo.html_url]
  );
  return { id: Number(rows[0].id), owner: repo.owner.login, repo: repo.name, defaultBranch: repo.default_branch, htmlUrl: repo.html_url };
}

/** Publicación abierta de este usuario (creada hace menos de una hora y sin terminar). */
export async function openPublication(userId: number, publicationId: unknown): Promise<Publication> {
  const id = Number(publicationId);
  if (!Number.isSafeInteger(id) || id <= 0) throw new PublishError('invalid-publication', 400);
  const { rows } = await getPool().query(
    `SELECT id, owner, repo, default_branch, html_url FROM publications
      WHERE id = $1 AND user_id = $2 AND status = 'created' AND created_at > now() - ${PUBLICATION_TTL}`,
    [id, userId]
  );
  const p = rows[0];
  if (!p) throw new PublishError('invalid-publication', 404);
  return { id: Number(p.id), owner: p.owner, repo: p.repo, defaultBranch: p.default_branch, htmlUrl: p.html_url };
}

export async function uploadBlob(token: string, pub: Publication, base64: string): Promise<string> {
  // GitHub puede tardar un instante en ver el repo recién creado: reintentos cortos
  for (let attempt = 1; ; attempt++) {
    const r = await gh(token, 'POST', `/repos/${pub.owner}/${pub.repo}/git/blobs`, { content: base64, encoding: 'base64' });
    if (r.ok && r.json?.sha) return r.json.sha as string;
    if ((r.status === 404 || r.status === 409) && attempt < 4) {
      await new Promise((res) => setTimeout(res, 500 * attempt));
      continue;
    }
    fail('subir imagen', r);
  }
}

export interface FinishInput {
  branch: string;
  message: string;
  files: { path: string; content: string }[];
  blobs: { path: string; sha: string }[];
}

export async function finishPublication(userId: number, token: string, pub: Publication, input: FinishInput) {
  const mode = (path: string) => (path.endsWith('.sh') ? '100755' : '100644');
  const tree = [
    ...input.files.map((f) => ({ path: f.path, mode: mode(f.path), type: 'blob', content: f.content })),
    ...input.blobs.map((b) => ({ path: b.path, mode: '100644', type: 'blob', sha: b.sha })),
  ];
  const base = `/repos/${pub.owner}/${pub.repo}`;
  const t = await gh(token, 'POST', `${base}/git/trees`, { tree });
  if (!t.ok || !t.json) fail('árbol', t);
  const c = await gh(token, 'POST', `${base}/git/commits`, { message: input.message, tree: t.json.sha, parents: [] });
  if (!c.ok || !c.json) fail('commit', c);
  const sha = c.json.sha as string;

  if (input.branch === pub.defaultBranch) {
    const r = await gh(token, 'PATCH', `${base}/git/refs/heads/${pub.defaultBranch}`, { sha, force: true });
    if (!r.ok) fail('rama', r);
  } else {
    // rama distinta de la inicial: se crea, pasa a ser la principal y se borra la inicial (solo tenía el README)
    const r1 = await gh(token, 'POST', `${base}/git/refs`, { ref: `refs/heads/${input.branch}`, sha });
    if (!r1.ok) fail('crear rama', r1);
    const r2 = await gh(token, 'PATCH', base, { default_branch: input.branch });
    if (!r2.ok) fail('rama principal', r2);
    const r3 = await gh(token, 'DELETE', `${base}/git/refs/heads/${pub.defaultBranch}`);
    if (!r3.ok && r3.status !== 204) console.error('[publish] borrar rama inicial:', r3.status);
  }

  await getPool().query(
    `UPDATE publications SET status = 'done', commit_sha = $3, default_branch = $4, finished_at = now() WHERE id = $1 AND user_id = $2`,
    [pub.id, userId, sha, input.branch]
  );
  return { htmlUrl: pub.htmlUrl, owner: pub.owner, repo: pub.repo, branch: input.branch, commitSha: sha };
}
