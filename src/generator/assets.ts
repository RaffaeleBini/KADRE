/**
 * Imágenes del sitio (portada, logo, catálogo) que el repositorio incluye en public/assets/.
 * Las usan igual el ZIP y «Publicar en GitHub»: así los dos tienen los mismos archivos.
 * Una imagen que no se puede leer se omite (como hacía el ZIP).
 */
import { Locale } from '../i18n/translations';
import { SiteContent } from '../types/builder';

export interface AssetFile {
  path: string;
  blob: Blob;
}

async function fetchImageAsBlob(url: string): Promise<Blob | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return await response.blob();
  } catch {
    return null;
  }
}

export async function collectAssetFiles(content: SiteContent, locale: Locale): Promise<AssetFile[]> {
  const out: AssetFile[] = [];
  const hero = await fetchImageAsBlob(content.heroImageUrl);
  if (hero) {
    out.push({ path: `public/assets/${content.heroImageName || (locale === 'it' ? 'copertina.jpg' : 'portada.jpg')}`, blob: hero });
  }
  if (content.logoDataUrl) {
    const logo = await fetchImageAsBlob(content.logoDataUrl);
    if (logo) out.push({ path: 'public/assets/logo-marca.png', blob: logo });
  }
  for (let i = 0; i < content.catalogItems.length; i++) {
    const url = content.catalogItems[i].imageUrl;
    if (!url) continue;
    const blob = await fetchImageAsBlob(url);
    if (blob) out.push({ path: `public/assets/catalogo-${i + 1}.jpg`, blob });
  }
  return out;
}
