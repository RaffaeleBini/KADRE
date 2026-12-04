/**
 * Página «Conexiones» (usuario con sesión): estado de GitHub y plataforma preferida.
 * Las plataformas de despliegue no guardan tokens: tarjetas con enlace a la cuenta gratuita,
 * aviso sobre el acceso de su app de GitHub a los repositorios nuevos y elección de la preferida.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, ExternalLink, Github, Unplug } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { LOGIN_URL } from '../auth/useAuth';
import { DeployPlatform } from '../types/builder';

interface Installation {
  id: number;
  account: string;
  repositorySelection: 'all' | 'selected';
  repositoryCount: number;
  settingsUrl: string;
}
interface ConnectionsData {
  github: { login: string; avatarUrl: string | null; tokenValid: boolean; installations: Installation[]; installUrl: string | null };
  preferredPlatform: DeployPlatform | null;
}

const PLATFORM_CARDS: { id: DeployPlatform; signup: string | null }[] = [
  { id: 'github-pages', signup: null },
  { id: 'vercel', signup: 'https://vercel.com/signup' },
  { id: 'netlify', signup: 'https://app.netlify.com/signup' },
  { id: 'cloudflare', signup: 'https://dash.cloudflare.com/sign-up' },
  { id: 'node-server', signup: 'https://dashboard.render.com/register' },
];
const PAGES_DOCS =
  'https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site';
const GITHUB_INSTALLATIONS = 'https://github.com/settings/installations';

const card = 'border border-[#D0D5DF] bg-white p-5 dark:border-[#262B36] dark:bg-[#111318]';
const muted = 'text-[#4B5565] dark:text-[#9BA4B5]';
const link =
  'inline-flex items-center gap-1 font-medium text-[#9A7400] underline-offset-2 hover:underline dark:text-[#F5C400]';
const primaryBtn =
  'inline-flex h-10 items-center gap-2 bg-[#F5C400] px-4 text-sm font-semibold text-[#0A0B0D] hover:bg-[#FFD000] cursor-pointer';
const secondaryBtn =
  'inline-flex h-10 items-center gap-2 border border-[#D0D5DF] px-4 text-sm font-medium hover:border-[#111318] dark:border-[#262B36] dark:hover:border-[#F4F6F9] cursor-pointer';

export function ConnectionsPage({
  locale,
  onBack,
  onDisconnected,
  onPreferredChange,
}: {
  locale: Locale;
  onBack: () => void;
  onDisconnected: () => void;
  onPreferredChange: (platform: DeployPlatform | null) => void;
}) {
  const t = TRANSLATIONS[locale].connections;
  const platformT = TRANSLATIONS[locale].exportStep.platforms;
  const [data, setData] = useState<ConnectionsData | null>(null);
  const [failed, setFailed] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [disconnectError, setDisconnectError] = useState(false);
  const [busy, setBusy] = useState(false);
  const confirmRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const confirmTitleId = useId();
  const platformsHeadingId = useId();

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const r = await fetch('/api/connections');
      if (!r.ok) throw new Error(String(r.status));
      setData(await r.json());
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  async function choosePlatform(value: DeployPlatform | null) {
    if (!data) return;
    const previous = data.preferredPlatform;
    setData({ ...data, preferredPlatform: value });
    setSaveMsg(null);
    try {
      const r = await fetch('/api/connections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferredPlatform: value }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setSaveMsg({ kind: 'ok', text: t.platforms.saved });
      onPreferredChange(value);
    } catch {
      setData((d) => (d ? { ...d, preferredPlatform: previous } : d));
      setSaveMsg({ kind: 'error', text: t.platforms.saveError });
    }
  }

  function openConfirm() {
    confirmRef.current?.showModal();
    // acción segura primero (React no escribe el atributo `autofocus` en el HTML)
    cancelRef.current?.focus();
  }

  async function disconnect() {
    setBusy(true);
    setDisconnectError(false);
    try {
      const r = await fetch('/api/connections/github/disconnect', { method: 'POST' });
      if (!r.ok) throw new Error(String(r.status));
      confirmRef.current?.close();
      onDisconnected();
    } catch {
      setDisconnectError(true);
    } finally {
      setBusy(false);
    }
  }

  const gh = data?.github;

  return (
    <section aria-labelledby={titleId} className="mx-auto max-w-[960px] px-4 py-10 sm:px-6">
      <button type="button" onClick={onBack} className={`${link} mb-6 cursor-pointer text-sm`}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.back}
      </button>
      <h1 id={titleId} className="text-3xl font-bold">
        {t.title}
      </h1>
      <p className={`mt-2 max-w-[65ch] ${muted}`}>{t.intro}</p>

      {!data && !failed ? <p className={`mt-8 ${muted}`}>{t.loading}</p> : null}
      {failed ? (
        <div className={`${card} mt-8 flex flex-wrap items-center gap-4`}>
          <p>{t.loadError}</p>
          <button type="button" onClick={() => void load()} className={secondaryBtn}>
            {t.retry}
          </button>
        </div>
      ) : null}

      {gh ? (
        <>
          {/* GitHub */}
          <div className={`${card} mt-8`}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Github className="h-5 w-5" aria-hidden="true" />
              {t.github.heading}
            </h2>
            <p className={`mt-3 flex items-center gap-2 text-sm ${muted}`}>
              {gh.avatarUrl ? <img src={gh.avatarUrl} alt="" className="h-6 w-6 rounded-full" referrerPolicy="no-referrer" /> : null}
              {t.github.connectedAs}{' '}
              <strong className="font-semibold text-[#111318] dark:text-[#F4F6F9]">{gh.login}</strong>
            </p>

            {!gh.tokenValid ? (
              <div className="mt-4 flex flex-col items-start gap-3 border border-[#B42318]/40 bg-[#B42318]/5 p-4 text-sm sm:flex-row dark:border-[#FF8A80]/40">
                <p className="flex flex-1 gap-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318] dark:text-[#FF8A80]" aria-hidden="true" />
                  {t.github.expired}
                </p>
                <a href={LOGIN_URL} className={primaryBtn}>
                  {t.github.reconnect}
                </a>
              </div>
            ) : gh.installations.length === 0 ? (
              <div className="mt-4 border border-[#9A7400]/40 bg-[#F5C400]/10 p-4 text-sm dark:border-[#F5C400]/40">
                <p>{t.github.noInstallation}</p>
                {gh.installUrl ? (
                  <a href={gh.installUrl} className={`${primaryBtn} mt-3`}>
                    {t.github.install}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <p className={`mt-2 ${muted}`}>{t.github.installMissingSlug}</p>
                )}
              </div>
            ) : (
              <ul className="mt-4 grid gap-2">
                {gh.installations.map((inst) => (
                  <li key={inst.id} className="flex flex-wrap items-center justify-between gap-3 border border-[#D0D5DF] p-3 text-sm dark:border-[#262B36]">
                    <span>
                      {(inst.repositorySelection === 'all' ? t.github.accessAll : t.github.accessSelected)
                        .replace('{account}', inst.account)
                        .replace('{n}', String(inst.repositoryCount))}
                    </span>
                    <a href={inst.settingsUrl} target="_blank" rel="noreferrer" className={`${link} text-sm`}>
                      {t.github.manage}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
                {gh.installations.some((i) => i.repositorySelection === 'selected') ? (
                  <li className={`text-xs ${muted}`}>{t.github.newReposNote}</li>
                ) : null}
              </ul>
            )}

            <button type="button" onClick={openConfirm} className={`${secondaryBtn} mt-5`}>
              <Unplug className="h-4 w-4" aria-hidden="true" />
              {t.github.disconnect}
            </button>
          </div>

          {/* Plataformas */}
          <fieldset className={`${card} mt-6`} aria-describedby={`${platformsHeadingId}-intro`}>
            <legend id={platformsHeadingId} className="float-left w-full text-xl font-bold">
              <h2>{t.platforms.heading}</h2>
            </legend>
            <p id={`${platformsHeadingId}-intro`} className={`clear-both pt-2 text-sm ${muted}`}>
              {t.platforms.intro}
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {PLATFORM_CARDS.map((p) => {
                const checked = data?.preferredPlatform === p.id;
                return (
                  <div
                    key={p.id}
                    className={`border p-4 text-sm transition-colors ${
                      checked ? 'border-[#9A7400] bg-[#F5C400]/10 dark:border-[#F5C400]' : 'border-[#D0D5DF] dark:border-[#262B36]'
                    }`}
                  >
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="radio"
                        name="preferred-platform"
                        value={p.id}
                        checked={checked}
                        onChange={() => void choosePlatform(p.id)}
                        className="mt-1 accent-[#9A7400] dark:accent-[#F5C400]"
                      />
                      <span>
                        <span className="block font-semibold">{platformT[p.id].label}</span>
                        <span className={`block ${muted}`}>{platformT[p.id].note}</span>
                      </span>
                    </label>
                    <div className="mt-3 grid gap-1.5 pl-7">
                      {p.signup ? (
                        <a href={p.signup} target="_blank" rel="noreferrer" className={link}>
                          {t.platforms.signup}
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <p className={muted}>
                          {t.platforms.pagesNote}{' '}
                          <a href={PAGES_DOCS} target="_blank" rel="noreferrer" className={link}>
                            docs.github.com
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </p>
                      )}
                      {p.signup ? (
                        <p className={`text-xs ${muted}`}>
                          {t.platforms.accessNote}{' '}
                          <a href={GITHUB_INSTALLATIONS} target="_blank" rel="noreferrer" className={link}>
                            {t.platforms.accessLink}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => void choosePlatform(null)}
                disabled={data?.preferredPlatform === null}
                className={`${secondaryBtn} disabled:cursor-default disabled:opacity-50`}
              >
                {t.platforms.clear}
              </button>
              <p
                aria-live="polite"
                className={`text-sm ${saveMsg?.kind === 'error' ? 'text-[#B42318] dark:text-[#FF8A80]' : muted}`}
              >
                {saveMsg?.text}
              </p>
            </div>
          </fieldset>

          <section className={`${card} mt-6`} aria-labelledby={`${platformsHeadingId}-privacy`}>
            <h2 id={`${platformsHeadingId}-privacy`} className="text-xl font-bold">
              {t.privacy.heading}
            </h2>
            <p className={`mt-1 text-sm ${muted}`}>{t.privacy.intro}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {t.privacy.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className={`mt-3 text-sm ${muted}`}>{t.privacy.notStored}</p>
            <p className={`mt-1 text-sm ${muted}`}>{t.privacy.remove}</p>
          </section>

          {/* Confirmación de desconexión: el foco empieza en la acción segura (Cancelar) */}
          <dialog
            ref={confirmRef}
            aria-labelledby={confirmTitleId}
            onClose={() => setDisconnectError(false)}
            className="kadre-dialog m-auto w-[min(28rem,calc(100%-2rem))] border border-[#D0D5DF] bg-[#F3F4F6] p-5 text-[#111318] dark:border-[#262B36] dark:bg-[#111318] dark:text-[#F4F6F9]"
          >
            <h1 id={confirmTitleId} className="text-lg font-bold">
              {t.github.disconnectTitle}
            </h1>
            <p className={`mt-2 text-sm ${muted}`}>{t.github.disconnectBody}</p>
            <p aria-live="polite" className="mt-2 min-h-5 text-sm text-[#B42318] dark:text-[#FF8A80]">
              {disconnectError ? t.github.disconnectError : ''}
            </p>
            <div className="mt-3 flex flex-wrap justify-end gap-3">
              <button type="button" disabled={busy} onClick={() => void disconnect()} className={`${secondaryBtn} text-[#B42318] dark:text-[#FF8A80]`}>
                {t.github.disconnectConfirm}
              </button>
              <form method="dialog">
                <button ref={cancelRef} type="submit" className={primaryBtn}>
                  {t.github.cancel}
                </button>
              </form>
            </div>
          </dialog>
        </>
      ) : null}
    </section>
  );
}
