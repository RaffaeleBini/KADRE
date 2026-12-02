/**
 * Cifrado de los tokens de GitHub (AES-256-GCM) y valores aleatorios para sesiones y `state`.
 * La clave viene de TOKEN_ENCRYPTION_KEY: 32 bytes en base64 (`openssl rand -base64 32`).
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const VERSION = 'v1';

export class EncryptionKeyError extends Error {
  constructor() {
    super('TOKEN_ENCRYPTION_KEY falta o no son 32 bytes en base64');
  }
}

function key(): Buffer {
  const raw = process.env.TOKEN_ENCRYPTION_KEY;
  const buf = raw ? Buffer.from(raw, 'base64') : Buffer.alloc(0);
  if (buf.length !== 32) throw new EncryptionKeyError();
  return buf;
}

/** Devuelve `v1.<iv>.<tag>.<cifrado>` en base64url. */
export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv, tag, data].map((p) => (typeof p === 'string' ? p : p.toString('base64url'))).join('.');
}

export function decrypt(token: string): string {
  const [version, iv, tag, data] = token.split('.');
  if (version !== VERSION || !iv || !tag || data === undefined) throw new Error('Formato cifrado desconocido');
  const decipher = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64url'));
  decipher.setAuthTag(Buffer.from(tag, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(data, 'base64url')), decipher.final()]).toString('utf8');
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
