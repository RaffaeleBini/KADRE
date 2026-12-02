/**
 * POST /api/publish/finish { publicationId, branch, message, files: [{path, content}], blobs: [{path, sha}] }
 * → un único commit con todo el sitio en la rama elegida.
 */
import {
  finishPublication,
  isValidBranch,
  isValidPath,
  MAX_FILES,
  MAX_TEXT_BYTES,
  openPublication,
  PublishError,
} from '../../server/publish.js';
import { publishEndpoint } from '../../server/publishApi.js';

export default publishEndpoint(async ({ user, token, body }) => {
  const branch = typeof body.branch === 'string' ? body.branch.trim() : '';
  if (!isValidBranch(branch)) throw new PublishError('invalid-branch', 400);
  const message = typeof body.message === 'string' && body.message.trim() ? body.message.trim().slice(0, 200) : 'KADRE';
  const files = Array.isArray(body.files) ? body.files : [];
  const blobs = Array.isArray(body.blobs) ? body.blobs : [];
  if (files.length === 0 || files.length + blobs.length > MAX_FILES) throw new PublishError('invalid-files', 400);

  const seen = new Set<string>();
  let bytes = 0;
  const okPath = (p: unknown): p is string => typeof p === 'string' && isValidPath(p) && !seen.has(p) && Boolean(seen.add(p));
  for (const f of files) {
    if (!f || !okPath(f.path) || typeof f.content !== 'string') throw new PublishError('invalid-files', 400);
    bytes += Buffer.byteLength(f.content);
  }
  for (const b of blobs) {
    if (!b || !okPath(b.path) || typeof b.sha !== 'string' || !/^[0-9a-f]{40}$/.test(b.sha)) throw new PublishError('invalid-files', 400);
  }
  if (bytes > MAX_TEXT_BYTES) throw new PublishError('too-large', 413);

  const pub = await openPublication(user.id, body.publicationId);
  return finishPublication(user.id, token, pub, { branch, message, files, blobs });
});
