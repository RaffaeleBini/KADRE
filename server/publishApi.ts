/** Preámbulo común de /api/publish/*: POST, mismo origen, sesión y token de GitHub válido. */
import { getSessionUser, type SessionUser } from './auth.js';
import { getUserToken } from './github.js';
import { isSameOrigin, json, methodNotAllowed } from './http.js';
import { PublishError } from './publish.js';

type Handler = (ctx: { user: SessionUser; token: string; body: Record<string, unknown> }) => Promise<unknown>;

export function publishEndpoint(handler: Handler) {
  return {
    async fetch(request: Request): Promise<Response> {
      if (request.method !== 'POST') return methodNotAllowed(['POST']);
      if (!isSameOrigin(request)) return json({ error: 'origin' }, 403);
      try {
        const user = await getSessionUser(request);
        if (!user) return json({ error: 'unauthenticated' }, 401);
        const body = await request.json().catch(() => null);
        if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'invalid-body' }, 400);
        const token = await getUserToken(user.id);
        if (!token) return json({ error: 'github-reconnect' }, 401);
        return json(await handler({ user, token, body: body as Record<string, unknown> }));
      } catch (err) {
        if (err instanceof PublishError) return json({ error: err.code }, err.status);
        console.error('[publish]', err);
        return json({ error: 'server' }, 500);
      }
    },
  };
}
