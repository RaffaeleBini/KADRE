/**
 * POST /api/connections/github/disconnect — «Desconectar GitHub».
 * Revoca en GitHub la autorización del usuario a KADRE, borra sus tokens y cierra todas sus
 * sesiones (en KADRE se entra con GitHub, así que desconectar también es salir).
 * La instalación de la app en su cuenta no se toca: la gestiona el usuario en GitHub.
 */
import { getSessionUser, SESSION_COOKIE } from '../../../server/auth.js';
import { getPool } from '../../../server/db.js';
import { getUserToken, revokeGrant } from '../../../server/github.js';
import { clearCookie, isSameOrigin, json, methodNotAllowed } from '../../../server/http.js';

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') return methodNotAllowed(['POST']);
    if (!isSameOrigin(request)) return json({ error: 'origin' }, 403);
    try {
      const user = await getSessionUser(request);
      if (!user) return json({ error: 'unauthenticated' }, 401);
      const token = await getUserToken(user.id);
      const revoked = token ? await revokeGrant(token) : true;
      if (!revoked) return json({ error: 'revoke-failed' }, 502);
      const pool = getPool();
      await pool.query('DELETE FROM github_tokens WHERE user_id = $1', [user.id]);
      await pool.query('DELETE FROM sessions WHERE user_id = $1', [user.id]);
      return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(request, SESSION_COOKIE) });
    } catch (err) {
      console.error('[connections] disconnect:', err);
      return json({ error: 'server' }, 500);
    }
  },
};
