/**
 * Panel «Publicar en GitHub» del paso de exportación.
 * - Sin sesión: invitación a entrar (solo si el inicio de sesión está disponible).
 * - Con sesión: resumen de lo que se creará, botón, progreso, resultado con el enlace de importación
 *   de la plataforma elegida, y errores con la acción que los resuelve.
 * El ZIP y la guía manual siguen debajo para quien no entra.
 */
import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, Github, Loader2, Rocket } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { AuthState, LOGIN_URL } from '../auth/useAuth';
import { platformAvailability } from '../generator/matrix';
import { DeployPlatform, GeneratedFile, GithubExportConfig, SiteContent } from '../types/builder';
import { PublishFailure, PublishResult, PublishStage, publishToGitHub } from '../publish/publishToGitHub';

const GITHUB_INSTALLATIONS = 'https://github.com/settings/installations';

/** Enlaces de importación verificados en la Fase 8.0 (solo Vercel preselecciona el repositorio). */
export function importUrl(platform: DeployPlatform, repo: PublishResult): string {
  switch (platform) {
    case 'vercel':
      return `https://vercel.com/new/import?s=${encodeURIComponent(repo.htmlUrl)}`;
    case 'netlify':
      return 'https://app.netlify.com/start';
    case 'cloudflare':
      return 'https://dash.cloudflare.com/?to=/:account/workers-and-pages/create';
    case 'node-server':
      return 'https://dashboard.render.com/web/new';
    case 'github-pages':
      return `${repo.htmlUrl}/settings/pages`;
  }
}

const primaryBtn =
  'inline-flex h-10 items-center justify-center gap-2 bg-[#F5C400] px-4 text-sm font-semibold text-[#0A0B0D] hover:bg-[#FFD000] cursor-pointer disabled:cursor-wait disabled:opacity-70';
const secondaryBtn =
  'inline-flex h-10 items-center gap-2 border border-[#D0D5DF] px-4 text-sm font-medium hover:border-[#111318] dark:border-[#262B36] dark:hover:border-[#F4F6F9] cursor-pointer';
const muted = 'text-[#4B5565] dark:text-[#9BA4B5]';
const link = 'font-medium text-[#9A7400] underline-offset-2 hover:underline dark:text-[#F5C400]';

export function PublishPanel({
  locale,
  auth,
  files,
  content,
  githubConfig,
  repoName,
  branch,
  stackId,
  onUpdateGithubConfig,
  onOpenConnections,
}: {
  locale: Locale;
  auth: AuthState;
  files: GeneratedFile[];
  content: SiteContent;
  githubConfig: GithubExportConfig;
  repoName: string;
  branch: string;
  stackId: string;
  onUpdateGithubConfig: (next: GithubExportConfig) => void;
  onOpenConnections: () => void;
}) {
  const t = TRANSLATIONS[locale].publish;
  const platformT = TRANSLATIONS[locale].exportStep.platforms;
  const user = auth.user;
  const [stage, setStage] = useState<{ stage: PublishStage; done?: number; total?: number } | null>(null);
  const [result, setResult] = useState<{ repo: PublishResult; platform: DeployPlatform } | null>(null);
  const [error, setError] = useState<PublishFailure | null>(null);

  // El repositorio se crea en la cuenta del usuario: el README y el script usan ese login
  useEffect(() => {
    if (user && githubConfig.username !== user.login) onUpdateGithubConfig({ ...githubConfig, username: user.login });
  }, [user, githubConfig, onUpdateGithubConfig]);

  // Otro nombre de repositorio = otra publicación: se olvida el resultado o el error anterior
  useEffect(() => {
    setResult(null);
    setError(null);
  }, [repoName]);

  if (auth.status === 'loading') return null;

  const frame = 'hud-frame border border-[#D0D5DF] bg-white p-6 dark:border-[#262B36] dark:bg-[#111318]';
  const heading = (
    <h2 className="flex items-center gap-2 text-base font-bold text-[#111318] dark:text-[#F4F6F9]">
      <Github className="h-4 w-4" aria-hidden="true" />
      {t.heading}
    </h2>
  );

  if (!user) {
    if (!auth.loginAvailable) return null;
    return (
      <section className={`${frame} flex flex-wrap items-center justify-between gap-4`}>
        <div className="max-w-[48ch]">
          {heading}
          <p className={`mt-1 text-sm ${muted}`}>{t.loginPrompt}</p>
        </div>
        <a href={LOGIN_URL} className={primaryBtn}>
          <Github className="h-4 w-4" aria-hidden="true" />
          {t.login}
        </a>
      </section>
    );
  }

  const preferred = user.preferredPlatform;
  const showPreferred =
    preferred && preferred !== githubConfig.deployPlatform && platformAvailability(stackId, preferred).status === 'available';
  const busy = stage !== null;

  async function publish() {
    setError(null);
    setResult(null);
    try {
      const repo = await publishToGitHub(
        {
          files,
          content,
          locale,
          repoName,
          visibility: githubConfig.visibility,
          branch,
          message: t.commitMessage,
          description: `${content.brandName} · ${t.repoDescription}`,
        },
        (s, p) => setStage({ stage: s, ...p })
      );
      setResult({ repo, platform: githubConfig.deployPlatform });
    } catch (err) {
      setError(err instanceof PublishFailure ? err : new PublishFailure('unknown'));
    } finally {
      setStage(null);
    }
  }

  const stageText = stage
    ? t.stages[stage.stage].replace('{done}', String((stage.done ?? 0) + 1)).replace('{total}', String(stage.total ?? 0))
    : '';

  return (
    <section className={`${frame} space-y-4`} aria-busy={busy}>
      {heading}

      {showPreferred ? (
        <p className={`flex flex-wrap items-center gap-2 text-xs ${muted}`}>
          {t.preferredHint.replace('{platform}', platformT[preferred].label)}
          <button
            type="button"
            onClick={() => onUpdateGithubConfig({ ...githubConfig, deployPlatform: preferred })}
            className={`${link} cursor-pointer`}
          >
            {t.usePreferred}
          </button>
        </p>
      ) : null}

      {!result && githubConfig.deployPlatform === 'github-pages' && githubConfig.visibility === 'private' ? (
        <p className="flex gap-2 border border-[#9A7400]/40 bg-[#F5C400]/10 p-3 text-xs dark:border-[#F5C400]/40">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7400] dark:text-[#F5C400]" aria-hidden="true" />
          {t.pagesPrivateWarning}
        </p>
      ) : null}

      {!result ? (
        <>
          <p className="text-sm">
            {t.willCreate}{' '}
            <code className="font-mono text-[#111318] dark:text-[#F4F6F9]">
              github.com/{user.login}/{repoName}
            </code>{' '}
            <span className={muted}>
              ({githubConfig.visibility === 'private' ? t.privateRepo : t.publicRepo} · {t.branchLabel}{' '}
              <code className="font-mono">{branch}</code> · {platformT[githubConfig.deployPlatform].label})
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void publish()} disabled={busy} className={primaryBtn}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Rocket className="h-4 w-4" aria-hidden="true" />}
              {busy ? t.busy : t.button}
            </button>
            <p aria-live="polite" className={`text-sm ${muted}`}>
              {stageText}
            </p>
          </div>
        </>
      ) : null}

      {error ? (
        <div role="alert" className="flex flex-col gap-3 border border-[#B42318]/40 bg-[#B42318]/5 p-4 text-sm dark:border-[#FF8A80]/40">
          <p className="flex gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318] dark:text-[#FF8A80]" aria-hidden="true" />
            {t.errors[error.code].replace('{detail}', error.detail ?? '')}
          </p>
          {error.code === 'app-not-installed' ? (
            <button type="button" onClick={onOpenConnections} className={`${secondaryBtn} self-start`}>
              {t.openConnections}
            </button>
          ) : null}
          {error.code === 'github-reconnect' || error.code === 'unauthenticated' ? (
            <a href={LOGIN_URL} className={`${secondaryBtn} self-start`}>
              {t.reconnect}
            </a>
          ) : null}
        </div>
      ) : null}

      {result ? (
        <div className="space-y-4">
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 border border-[#9A7400]/40 bg-[#F5C400]/10 p-4 dark:border-[#F5C400]/40">
            <p className="flex gap-2 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7400] dark:text-[#F5C400]" aria-hidden="true" />
              <span>
                <strong>{t.successTitle}</strong> · {t.successBody}
              </span>
            </p>
            <a href={result.repo.htmlUrl} target="_blank" rel="noreferrer" className={secondaryBtn}>
              {t.openRepo}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold">{t.nextStepTitle}</h3>
            <p className={`text-sm ${muted}`}>{t.nextStep[result.platform]}</p>
            <a href={importUrl(result.platform, result.repo)} target="_blank" rel="noreferrer" className={primaryBtn}>
              {t.importButton[result.platform]}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            {result.platform !== 'github-pages' ? (
              <p className={`text-xs ${muted}`}>
                {t.accessNote}{' '}
                <a href={GITHUB_INSTALLATIONS} target="_blank" rel="noreferrer" className={link}>
                  {t.accessLink}
                </a>
                .
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
