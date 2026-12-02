/** POST /api/publish/start { repoName, visibility, description } → crea el repositorio vacío (solo README). */
import { isValidRepoName, PublishError, startPublication } from '../../server/publish.js';
import { publishEndpoint } from '../../server/publishApi.js';

export default publishEndpoint(async ({ user, token, body }) => {
  const repoName = typeof body.repoName === 'string' ? body.repoName.trim() : '';
  if (!isValidRepoName(repoName)) throw new PublishError('invalid-repo', 400);
  const visibility = body.visibility === 'public' ? 'public' : 'private';
  const description = typeof body.description === 'string' ? body.description : '';
  return startPublication(user.id, token, { repoName, visibility, description });
});
