/**
 * Plugin de Vite solo para `npm run dev`: sirve las funciones de `api/*.ts` igual que Vercel,
 * sin la CLI de Vercel. Convierte la petición de Node en una `Request` estándar, llama a
 * `export default { fetch }` del archivo y devuelve la `Response`.
 * En producción no se usa: Vercel despliega `api/` por su cuenta.
 */
import type { Plugin, ViteDevServer } from 'vite';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { IncomingMessage } from 'node:http';

async function readBody(req: IncomingMessage): Promise<Buffer | undefined> {
  if (req.method === 'GET' || req.method === 'HEAD') return undefined;
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

export function devApi(root: string): Plugin {
  return {
    name: 'kadre-dev-api',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const match = /^\/api\/([a-z0-9-]+(?:\/[a-z0-9-]+)*)$/.exec(url.pathname);
        if (!match) return next();
        const file = path.join(root, 'api', `${match[1]}.ts`);
        if (!existsSync(file)) return next();
        try {
          const mod = await server.ssrLoadModule(file);
          const host = req.headers.host ?? 'localhost';
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === 'string') headers.set(k, v);
            else if (Array.isArray(v)) headers.set(k, v.join(', '));
          }
          const request = new Request(`http://${host}${req.url}`, {
            method: req.method,
            headers,
            body: (await readBody(req)) as Uint8Array<ArrayBuffer> | undefined,
          });
          const response: Response = await mod.default.fetch(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => {
            if (key !== 'set-cookie') res.setHeader(key, value);
          });
          const cookies = response.headers.getSetCookie();
          if (cookies.length) res.setHeader('set-cookie', cookies);
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          server.ssrFixStacktrace(err as Error);
          console.error('[api]', err);
          res.statusCode = 500;
          res.end('Error interno');
        }
      });
    },
  };
}
