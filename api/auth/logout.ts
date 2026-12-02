/** POST /api/auth/logout — cierra la sesión (la borra del servidor y de la cookie). */
import { deleteSession, SESSION_COOKIE } from '../../server/auth.js';
import { clearCookie, isSameOrigin, json, methodNotAllowed } from '../../server/http.js';

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') return methodNotAllowed(['POST']);
    if (!isSameOrigin(request)) return json({ error: 'origin' }, 403);
    try {
      await deleteSession(request);
    } catch (err) {
      console.error('[auth] logout:', err);
    }
    return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(request, SESSION_COOKIE) });
  },
};
