/**
 * PostgreSQL real para los tests del backend (embedded-postgres, sin Docker).
 * Cada archivo de test usa su propio puerto: Vitest los ejecuta en paralelo.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { closePool } from '../../server/db';
import { migrate } from '../../server/migrate';

type Embedded = {
  start(): Promise<void>;
  stop(): Promise<void>;
  initialise(): Promise<void>;
  createDatabase(n: string): Promise<void>;
};

export async function startTestDatabase(port: number): Promise<{ url: string; stop: () => Promise<void> }> {
  const { default: EmbeddedPostgres } = await import('embedded-postgres');
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kadre-pg-'));
  const server = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'kadre',
    password: 'kadre',
    port,
    persistent: false,
    onLog: () => {},
    onError: () => {},
  }) as Embedded;
  await server.initialise();
  await server.start();
  await server.createDatabase('kadre_test');
  const url = `postgresql://kadre:kadre@127.0.0.1:${port}/kadre_test`;
  process.env.DATABASE_URL = url;
  await migrate();
  return {
    url,
    async stop() {
      await closePool();
      await server.stop();
      fs.rmSync(dataDir, { recursive: true, force: true });
    },
  };
}
