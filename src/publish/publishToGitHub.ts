/**
 * «Publicar en GitHub» desde el navegador: los mismos archivos que el ZIP (texto generado +
 * imágenes de public/assets/), en tres pasos contra /api/publish/* para no superar el límite
 * de tamaño de cada petición. Las imágenes se comprueban ANTES de crear el repositorio.
 */
import { collectAssetFiles } from '../generator/assets';
import { Locale } from '../i18n/translations';
import { GeneratedFile, SiteContent } from '../types/builder';

export const MAX_IMAGE_BYTES = 3_000_000;

export type PublishStage = 'checking' | 'creating' | 'uploading' | 'committing';
export type PublishErrorCode =
  | 'image-too-large'
  | 'repo-exists'
  | 'invalid-repo'
  | 'invalid-branch'
  | 'app-not-installed'
  | 'github-reconnect'
  | 'unauthenticated'
  | 'network'
  | 'unknown';

export class PublishFailure extends Error {
  constructor(
    public code: PublishErrorCode,
    public detail?: string
  ) {
    super(code);
  }
}

export interface PublishResult {
  htmlUrl: string;
  owner: string;
  repo: string;
  branch: string;
}

async function api<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new PublishFailure('network');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const known: PublishErrorCode[] = ['repo-exists', 'invalid-repo', 'invalid-branch', 'app-not-installed', 'github-reconnect', 'unauthenticated'];
    throw new PublishFailure(known.includes(json.error) ? json.error : 'unknown', json.error);
  }
  return json as T;
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',', 2)[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function publishToGitHub(
  input: {
    files: GeneratedFile[];
    content: SiteContent;
    locale: Locale;
    repoName: string;
    visibility: 'public' | 'private';
    branch: string;
    message: string;
    description: string;
  },
  onStage: (stage: PublishStage, progress?: { done: number; total: number }) => void
): Promise<PublishResult> {
  onStage('checking');
  const assets = await collectAssetFiles(input.content, input.locale);
  const big = assets.find((a) => a.blob.size > MAX_IMAGE_BYTES);
  if (big) throw new PublishFailure('image-too-large', big.path);
  const encoded = await Promise.all(assets.map(async (a) => ({ path: a.path, base64: await toBase64(a.blob) })));

  onStage('creating');
  const pub = await api<{ id: number }>('/api/publish/start', {
    repoName: input.repoName,
    visibility: input.visibility,
    description: input.description,
  });

  const blobs: { path: string; sha: string }[] = [];
  for (const [i, a] of encoded.entries()) {
    onStage('uploading', { done: i, total: encoded.length });
    const { sha } = await api<{ sha: string }>('/api/publish/blob', { publicationId: pub.id, content: a.base64 });
    blobs.push({ path: a.path, sha });
  }

  onStage('committing');
  return api<PublishResult>('/api/publish/finish', {
    publicationId: pub.id,
    branch: input.branch,
    message: input.message,
    files: input.files.map((f) => ({ path: f.path, content: f.content })),
    blobs,
  });
}
