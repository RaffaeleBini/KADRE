/**
 * Inicio de sesión con la GitHub App, lista de invitaciones y sesiones en el servidor.
 *
 * Variables de entorno:
 *  - GITHUB_APP_CLIENT_ID / GITHUB_APP_CLIENT_SECRET  credenciales OAuth de la GitHub App
 *  - TOKEN_ENCRYPTION_KEY                             cifra los tokens de GitHub guardados
 *  - ADMIN_GITHUB_LOGINS                              logins administradores, separados por comas
 *  - DATABASE_URL                                     PostgreSQL
 */
import { getPool } from './db.js';
import { encrypt, randomToken, sha256 } from './crypto.js';
import { parseCookies } from './http.js';

export const SESSION_COOKIE = 'kadre_session';
export const STATE_COOKIE = 'kadre_oauth_state';
export const SESSION_DAYS = 30;
export const CALLBACK_PATH = '/api/auth/github/callback';

export interface SessionUser {
  id: number;
  login: string;
  name: string | null;
  avatarUrl: string | null;
  isAdmin: boolean;
  preferredPlatform: string | null;
}

export function githubConfig(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.GITHUB_APP_CLIENT_ID?.trim();
  const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

/** El inicio de sesión solo se ofrece si están todas las piezas configuradas. */
export function loginAvailable(): boolean {
  return Boolean(githubConfig() && process.env.TOKEN_ENCRYPTION_KEY && process.env.DATABASE_URL);
}

/** Login de GitHub normalizado; GitHub no distingue mayúsculas en los logins. */
export function normalizeLogin(login: string): string {
  return login.trim().toLowerCase();
}

/** Logins válidos de GitHub: letras, números y guiones simples, máximo 39. */
export function isValidLogin(login: string): boolean {
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(login);
}

export function isAdmin(login: string): boolean {
  return (process.env.ADMIN_GITHUB_LOGINS ?? '')
    .split(',')
    .map(normalizeLogin)
    .filter(Boolean)
    .includes(normalizeLogin(login));
}

export async function isAllowed(login: string): Promise<boolean> {
  if (isAdmin(login)) return true;
  const { rowCount } = await getPool().query('SELECT 1 FROM invites WHERE login = $1', [normalizeLogin(login)]);
  return (rowCount ?? 0) > 0;
}

export interface GitHubTokens {
  access_token: string;
  expires_in?: number;
  refresh_token?: string;
  refresh_token_expires_in?: number;
}

export interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string | null;
}

const seconds = (s?: number) => (s ? new Date(Date.now() + s * 1000) : null);

/** Crea o actualiza el usuario y guarda sus tokens cifrados. Devuelve el id interno. */
export async function upsertUser(gh: GitHubUser, tokens: GitHubTokens): Promise<number> {
  const pool = getPool();
  const { rows } = await pool.query<{ id: string }>(
    `INSERT INTO users (github_id, login, name, avatar_url, last_login_at)
     VALUES ($1, $2, $3, $4, now())
     ON CONFLICT (github_id) DO UPDATE
       SET login = EXCLUDED.login, name = EXCLUDED.name, avatar_url = EXCLUDED.avatar_url, last_login_at = now()
     RETURNING id`,
    [gh.id, gh.login, gh.name, gh.avatar_url]
  );
  const userId = Number(rows[0].id);
  await pool.query(
    `INSERT INTO github_tokens (user_id, access_token_enc, access_expires_at, refresh_token_enc, refresh_expires_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, now())
     ON CONFLICT (user_id) DO UPDATE
       SET access_token_enc = EXCLUDED.access_token_enc, access_expires_at = EXCLUDED.access_expires_at,
           refresh_token_enc = EXCLUDED.refresh_token_enc, refresh_expires_at = EXCLUDED.refresh_expires_at,
           updated_at = now()`,
    [
      userId,
      encrypt(tokens.access_token),
      seconds(tokens.expires_in),
      tokens.refresh_token ? encrypt(tokens.refresh_token) : null,
      seconds(tokens.refresh_token_expires_in),
    ]
  );
  return userId;
}

/** Crea una sesión y devuelve el valor de la cookie (en la base de datos solo queda su hash). */
export async function createSession(userId: number): Promise<string> {
  const token = randomToken();
  await getPool().query(
    `INSERT INTO sessions (id_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))`,
    [sha256(token), userId, SESSION_DAYS]
  );
  return token;
}

export async function getSessionUser(request: Request): Promise<SessionUser | null> {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (!token) return null;
  const { rows } = await getPool().query<{
    id: string;
    login: string;
    name: string | null;
    avatar_url: string | null;
    preferred_platform: string | null;
  }>(
    `SELECT u.id, u.login, u.name, u.avatar_url, u.preferred_platform
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.id_hash = $1 AND s.expires_at > now()`,
    [sha256(token)]
  );
  const u = rows[0];
  if (!u) return null;
  return {
    id: Number(u.id),
    login: u.login,
    name: u.name,
    avatarUrl: u.avatar_url,
    isAdmin: isAdmin(u.login),
    preferredPlatform: u.preferred_platform,
  };
}

export async function deleteSession(request: Request): Promise<void> {
  const token = parseCookies(request)[SESSION_COOKIE];
  if (token) await getPool().query('DELETE FROM sessions WHERE id_hash = $1', [sha256(token)]);
}

/** Cierra todas las sesiones de un login (al quitar su invitación). Devuelve cuántas. */
export async function deleteSessionsOfLogin(login: string): Promise<number> {
  const { rowCount } = await getPool().query(
    'DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE lower(login) = $1)',
    [normalizeLogin(login)]
  );
  return rowCount ?? 0;
}
