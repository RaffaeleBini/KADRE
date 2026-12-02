/** GET /api/auth/me — quién ha iniciado sesión (o nadie) y si el inicio de sesión está disponible. */
import { getSessionUser, loginAvailable } from '../../server/auth.js';
import { json, methodNotAllowed } from '../../server/http.js';

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed(['GET']);
    const available = loginAvailable();
    if (!available) return json({ user: null, loginAvailable: false });
    try {
      return json({ user: await getSessionUser(request), loginAvailable: true });
    } catch (err) {
      console.error('[auth] me:', err);
      return json({ user: null, loginAvailable: false }, 503);
    }
  },
};
