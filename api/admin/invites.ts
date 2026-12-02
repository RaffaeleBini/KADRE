/**
 * /api/admin/invites — lista de invitaciones (solo administradores).
 *  GET                       → { invites: [{ login, note, createdAt, hasLoggedIn }] }
 *  POST { login, note? }     → añade (idempotente)
 *  DELETE ?login=…           → quita y cierra sus sesiones
 */
import { deleteSessionsOfLogin, getSessionUser, isValidLogin, normalizeLogin } from '../../server/auth.js';
import { getPool } from '../../server/db.js';
import { isSameOrigin, json, methodNotAllowed } from '../../server/http.js';

export default {
  async fetch(request: Request): Promise<Response> {
    if (!['GET', 'POST', 'DELETE'].includes(request.method)) return methodNotAllowed(['GET', 'POST', 'DELETE']);
    if (request.method !== 'GET' && !isSameOrigin(request)) return json({ error: 'origin' }, 403);
    try {
      const user = await getSessionUser(request);
      if (!user) return json({ error: 'unauthenticated' }, 401);
      if (!user.isAdmin) return json({ error: 'forbidden' }, 403);
      const pool = getPool();

      if (request.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT i.login, i.note, i.created_at,
                  EXISTS (SELECT 1 FROM users u WHERE lower(u.login) = i.login) AS has_logged_in
             FROM invites i ORDER BY i.created_at DESC`
        );
        return json({
          invites: rows.map((r) => ({ login: r.login, note: r.note, createdAt: r.created_at, hasLoggedIn: r.has_logged_in })),
        });
      }

      if (request.method === 'POST') {
        const body = (await request.json().catch(() => null)) as { login?: unknown; note?: unknown } | null;
        const raw = typeof body?.login === 'string' ? body.login.trim().replace(/^@/, '') : '';
        if (!isValidLogin(raw)) return json({ error: 'invalid-login' }, 400);
        const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 200) || null : null;
        await pool.query(
          `INSERT INTO invites (login, note, created_by) VALUES ($1, $2, $3)
           ON CONFLICT (login) DO UPDATE SET note = COALESCE(EXCLUDED.note, invites.note)`,
          [normalizeLogin(raw), note, user.login]
        );
        return json({ ok: true, login: normalizeLogin(raw) }, 201);
      }

      // DELETE
      const login = new URL(request.url).searchParams.get('login') ?? '';
      if (!isValidLogin(login)) return json({ error: 'invalid-login' }, 400);
      const { rowCount } = await pool.query('DELETE FROM invites WHERE login = $1', [normalizeLogin(login)]);
      const closedSessions = await deleteSessionsOfLogin(login);
      return json({ ok: true, removed: (rowCount ?? 0) > 0, closedSessions });
    } catch (err) {
      console.error('[admin] invites:', err);
      return json({ error: 'server' }, 500);
    }
  },
};
