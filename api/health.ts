/**
 * GET /api/health — estado del backend de KADRE.
 * No expone detalles internos: solo si la base de datos está configurada y responde.
 */
import { DatabaseNotConfiguredError, getPool } from '../server/db.js';

export async function GET(): Promise<Response> {
  let database: 'ok' | 'not-configured' | 'error';
  try {
    await getPool().query('SELECT 1');
    database = 'ok';
  } catch (err) {
    database = err instanceof DatabaseNotConfiguredError ? 'not-configured' : 'error';
    if (database === 'error') console.error('[health] base de datos:', err);
  }
  return Response.json(
    { ok: database === 'ok', database },
    { status: database === 'ok' ? 200 : 503, headers: { 'Cache-Control': 'no-store' } }
  );
}

export default {
  fetch(request: Request): Promise<Response> | Response {
    if (request.method !== 'GET') {
      return new Response(null, { status: 405, headers: { Allow: 'GET' } });
    }
    return GET();
  },
};
