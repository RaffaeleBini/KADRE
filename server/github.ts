/**
 * Acceso a GitHub en nombre del usuario: token con renovación automática, instalaciones de la
 * GitHub App y revocación. Los tokens de la GitHub App caducan a las 8 h; el refresh token, a los 6 meses.
 */
import { getPool } from './db.js';
import { decrypt, encrypt } from './crypto.js';
import { githubConfig, type GitHubTokens } from './auth.js';

const API = 'https://api.github.com';
/** Margen para no usar un token a punto de caducar. */
const EARLY_REFRESH_MS = 5 * 60 * 1000;

export function ghHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

const seconds = (s?: number) => (s ? new Date(Date.now() + s * 1000) : null);

/**
 * Token de acceso válido del usuario, renovado si hace falta. `null` si no hay token o si
 * GitHub ya no lo acepta (refresh caducado o acceso revocado): el usuario debe volver a entrar.
 */
export async function getUserToken(userId: number): Promise<string | null> {
  const pool = getPool();
  const { rows } = await pool.query<{
    access_token_enc: string;
    access_expires_at: Date | null;
    refresh_token_enc: string | null;
    refresh_expires_at: Date | null;
  }>('SELECT access_token_enc, access_expires_at, refresh_token_enc, refresh_expires_at FROM github_tokens WHERE user_id = $1', [userId]);
  const row = rows[0];
  if (!row) return null;
  if (!row.access_expires_at || row.access_expires_at.getTime() - EARLY_REFRESH_MS > Date.now()) {
    return decrypt(row.access_token_enc);
  }
  const config = githubConfig();
  if (!config || !row.refresh_token_enc || (row.refresh_expires_at && row.refresh_expires_at.getTime() <= Date.now())) {
    return null;
  }
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: 'refresh_token',
      refresh_token: decrypt(row.refresh_token_enc),
    }),
  });
  const tokens = (await res.json().catch(() => ({}))) as GitHubTokens & { error?: string };
  if (!tokens.access_token) {
    console.error('[github] renovación rechazada:', tokens.error ?? res.status);
    return null;
  }
  await pool.query(
    `UPDATE github_tokens SET access_token_enc = $2, access_expires_at = $3, refresh_token_enc = $4,
            refresh_expires_at = $5, updated_at = now() WHERE user_id = $1`,
    [
      userId,
      encrypt(tokens.access_token),
      seconds(tokens.expires_in),
      tokens.refresh_token ? encrypt(tokens.refresh_token) : row.refresh_token_enc,
      tokens.refresh_token ? seconds(tokens.refresh_token_expires_in) : row.refresh_expires_at,
    ]
  );
  return tokens.access_token;
}

export interface Installation {
  id: number;
  account: string;
  repositorySelection: 'all' | 'selected';
  repositoryCount: number;
  settingsUrl: string;
}

/** Instalaciones de la GitHub App de KADRE visibles para el usuario (solo esta app). `null`: token no válido. */
export async function listInstallations(token: string): Promise<Installation[] | null> {
  const res = await fetch(`${API}/user/installations?per_page=100`, { headers: ghHeaders(token) });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`GET /user/installations: ${res.status}`);
  const body = (await res.json()) as {
    installations: { id: number; account: { login: string } | null; repository_selection: 'all' | 'selected'; html_url: string }[];
  };
  return Promise.all(
    body.installations.map(async (i) => {
      const r = await fetch(`${API}/user/installations/${i.id}/repositories?per_page=1`, { headers: ghHeaders(token) });
      const count = r.ok ? ((await r.json()) as { total_count: number }).total_count : 0;
      return {
        id: i.id,
        account: i.account?.login ?? '',
        repositorySelection: i.repository_selection,
        repositoryCount: count,
        settingsUrl: i.html_url,
      };
    })
  );
}

/** Revoca la autorización del usuario a la app (todos sus tokens). Las instalaciones siguen. */
export async function revokeGrant(token: string): Promise<boolean> {
  const config = githubConfig();
  if (!config) return false;
  const res = await fetch(`${API}/applications/${config.clientId}/grant`, {
    method: 'DELETE',
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64')}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ access_token: token }),
  });
  // 204: revocada; 404/422: el token ya no era válido (nada que revocar)
  return res.status === 204 || res.status === 404 || res.status === 422;
}

/** Enlace para instalar la app en una cuenta (o añadir repositorios), si se conoce el slug. */
export function installUrl(): string | null {
  const slug = process.env.GITHUB_APP_SLUG?.trim();
  return slug ? `https://github.com/apps/${encodeURIComponent(slug)}/installations/new` : null;
}
