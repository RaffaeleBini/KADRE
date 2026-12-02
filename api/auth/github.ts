/** GET /api/auth/github — empieza el inicio de sesión: redirige a GitHub con un `state` aleatorio. */
import { CALLBACK_PATH, githubConfig, loginAvailable, STATE_COOKIE } from '../../server/auth.js';
import { randomToken } from '../../server/crypto.js';
import { cookie, methodNotAllowed, redirect } from '../../server/http.js';

export default {
  fetch(request: Request): Response {
    if (request.method !== 'GET') return methodNotAllowed(['GET']);
    const config = githubConfig();
    if (!config || !loginAvailable()) return redirect('/?login=unavailable');
    const origin = new URL(request.url).origin;
    const state = randomToken(16);
    const authorize = new URL('https://github.com/login/oauth/authorize');
    authorize.searchParams.set('client_id', config.clientId);
    authorize.searchParams.set('redirect_uri', origin + CALLBACK_PATH);
    authorize.searchParams.set('state', state);
    return redirect(authorize.toString(), [cookie(request, STATE_COOKIE, state, 600)]);
  },
};
