/** Utilidades HTTP comunes a las funciones de api/: cookies, JSON, redirecciones y origen. */

export function parseCookies(request: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (request.headers.get('cookie') ?? '').split(/;\s*/)) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i)] = decodeURIComponent(part.slice(i + 1));
  }
  return out;
}

/** Cookie HttpOnly + SameSite=Lax; `Secure` cuando la petición llega por https. */
export function cookie(request: Request, name: string, value: string, maxAgeSeconds: number): string {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export function clearCookie(request: Request, name: string): string {
  return cookie(request, name, '', 0);
}

export function json(body: unknown, status = 200, headers: HeadersInit = {}): Response {
  const h = new Headers(headers);
  h.set('Cache-Control', 'no-store');
  return Response.json(body, { status, headers: h });
}

export function redirect(location: string, cookies: string[] = []): Response {
  const h = new Headers({ Location: location, 'Cache-Control': 'no-store' });
  for (const c of cookies) h.append('Set-Cookie', c);
  return new Response(null, { status: 302, headers: h });
}

export function methodNotAllowed(allow: string[]): Response {
  return new Response(null, { status: 405, headers: { Allow: allow.join(', ') } });
}

/**
 * Protección CSRF de las peticiones que cambian datos: el navegador envía `Origin` en los
 * POST/DELETE; debe coincidir con el origen de la propia petición.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  return origin !== null && origin === new URL(request.url).origin;
}
