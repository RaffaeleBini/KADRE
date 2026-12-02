import JSZip from 'jszip';
import { Locale } from '../i18n/translations';
import { GeneratedFile, SiteContent } from '../types/builder';
import { sanitizeRepoSlug } from './context';
import { collectAssetFiles } from './assets';

export async function downloadRepositoryZip(
  files: GeneratedFile[],
  content: SiteContent,
  repoName: string,
  locale: Locale = 'es'
): Promise<void> {
  const zip = new JSZip();
  const slug = sanitizeRepoSlug(repoName || content.brandName, locale);

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  for (const asset of await collectAssetFiles(content, locale)) {
    zip.file(asset.path, asset.blob);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `${slug}-github-repo.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(downloadUrl);
}
