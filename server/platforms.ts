/** Plataformas de despliegue que se pueden elegir como preferidas (mismos ids que DeployPlatform). */
export const PLATFORMS = ['github-pages', 'vercel', 'netlify', 'cloudflare', 'node-server'] as const;
export type Platform = (typeof PLATFORMS)[number];
