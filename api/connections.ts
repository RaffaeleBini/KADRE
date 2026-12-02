/**
 * /api/connections — página «Conexiones» del usuario con sesión.
 *  GET                         → estado de GitHub (instalaciones de la app) y plataforma preferida
 *  PUT { preferredPlatform }   → guarda la plataforma preferida (o null)
 * Las plataformas de despliegue no guardan tokens: solo se recuerda la preferida.
 */
import { getSessionUser } from '../server/auth.js';
import { getPool } from '../server/db.js';
import { getUserToken, installUrl, listInstallations } from '../server/github.js';
import { isSameOrigin, json, methodNotAllowed } from '../server/http.js';
import { type Platform, PLATFORMS } from '../server/platforms.js';

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'PUT') return methodNotAllowed(['GET', 'PUT']);
    if (request.method === 'PUT' && !isSameOrigin(request)) return json({ error: 'origin' }, 403);
    try {
      const user = await getSessionUser(request);
      if (!user) return json({ error: 'unauthenticated' }, 401);
      const pool = getPool();

      if (request.method === 'PUT') {
        const body = (await request.json().catch(() => null)) as { preferredPlatform?: unknown } | null;
        const value = body?.preferredPlatform ?? null;
        if (value !== null && !PLATFORMS.includes(value as Platform)) return json({ error: 'invalid-platform' }, 400);
        await pool.query('UPDATE users SET preferred_platform = $2 WHERE id = $1', [user.id, value]);
        return json({ ok: true, preferredPlatform: value });
      }

      const { rows } = await pool.query<{ preferred_platform: Platform | null }>(
        'SELECT preferred_platform FROM users WHERE id = $1',
        [user.id]
      );
      const token = await getUserToken(user.id);
      const installations = token ? await listInstallations(token) : null;
      return json({
        github: {
          login: user.login,
          avatarUrl: user.avatarUrl,
          // false: GitHub ya no acepta el token (caducado o revocado) → volver a entrar
          tokenValid: installations !== null,
          installations: installations ?? [],
          installUrl: installUrl(),
        },
        preferredPlatform: rows[0]?.preferred_platform ?? null,
      });
    } catch (err) {
      console.error('[connections]', err);
      return json({ error: 'server' }, 500);
    }
  },
};
