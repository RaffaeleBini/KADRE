/**
 * GET /api/auth/github/callback — vuelta desde GitHub.
 * Comprueba el `state`, canjea el código, comprueba la invitación y crea la sesión.
 * A quien no está invitado no se le guarda nada.
 */
import {
  CALLBACK_PATH,
  createSession,
  githubConfig,
  type GitHubTokens,
  type GitHubUser,
  isAllowed,
  SESSION_COOKIE,
  SESSION_DAYS,
  STATE_COOKIE,
  upsertUser,
} from '../../../server/auth.js';
import { clearCookie, cookie, methodNotAllowed, parseCookies, redirect } from '../../../server/http.js';

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return methodNotAllowed(['GET']);
    const url = new URL(request.url);
    const clearState = clearCookie(request, STATE_COOKIE);
    const fail = (reason: string) => redirect(`/?login=${reason}`, [clearState]);

    const config = githubConfig();
    if (!config) return fail('unavailable');

    const state = url.searchParams.get('state');
    const expected = parseCookies(request)[STATE_COOKIE];
    if (!state || !expected || state !== expected) return fail('error');

    const code = url.searchParams.get('code');
    if (!code) return fail('cancelled'); // el usuario pulsó «Cancel» en GitHub

    try {
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          code,
          redirect_uri: url.origin + CALLBACK_PATH,
        }),
      });
      const tokens = (await tokenRes.json()) as GitHubTokens & { error?: string };
      if (!tokens.access_token) {
        console.error('[auth] canje del código rechazado:', tokens.error ?? tokenRes.status);
        return fail('error');
      }

      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
      });
      if (!userRes.ok) {
        console.error('[auth] GET /user:', userRes.status);
        return fail('error');
      }
      const gh = (await userRes.json()) as GitHubUser;

      if (!(await isAllowed(gh.login))) {
        return redirect(`/?login=not-invited&as=${encodeURIComponent(gh.login)}`, [clearState]);
      }

      const userId = await upsertUser(gh, tokens);
      const session = await createSession(userId);
      return redirect('/?login=ok', [clearState, cookie(request, SESSION_COOKIE, session, SESSION_DAYS * 86400)]);
    } catch (err) {
      console.error('[auth] callback:', err);
      return fail('error');
    }
  },
};
