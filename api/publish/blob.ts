/** POST /api/publish/blob { publicationId, content (base64) } → sha de la imagen subida. */
import { MAX_BLOB_BASE64, openPublication, PublishError, uploadBlob } from '../../server/publish.js';
import { publishEndpoint } from '../../server/publishApi.js';

export default publishEndpoint(async ({ user, token, body }) => {
  const content = typeof body.content === 'string' ? body.content : '';
  if (!content || content.length > MAX_BLOB_BASE64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(content)) {
    throw new PublishError(content.length > MAX_BLOB_BASE64 ? 'too-large' : 'invalid-blob', content.length > MAX_BLOB_BASE64 ? 413 : 400);
  }
  const pub = await openPublication(user.id, body.publicationId);
  return { sha: await uploadBlob(token, pub, content) };
});
