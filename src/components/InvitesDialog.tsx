/**
 * Panel de invitaciones (solo administradores): `<dialog>` modal nativo abierto con showModal().
 * El navegador da el foco inicial (autofocus), la contención del foco, Esc y el retorno del foco.
 */
import { FormEvent, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';

interface Invite {
  login: string;
  note: string | null;
  createdAt: string;
  hasLoggedIn: boolean;
}

const API = '/api/admin/invites';

/**
 * Avatar público de la cuenta invitada (github.com/<login>.png). Sirve para comprobar de un vistazo
 * que el login es de la persona correcta: si la cuenta no existe, GitHub responde 404 y se ve un hueco.
 */
function InviteAvatar({ login }: { login: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span aria-hidden="true" className="h-8 w-8 shrink-0 border border-dashed border-[#D0D5DF] dark:border-[#262B36]" />
  ) : (
    <img
      src={`https://github.com/${encodeURIComponent(login)}.png?size=64`}
      alt=""
      width={32}
      height={32}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-8 w-8 shrink-0 border border-[#D0D5DF] dark:border-[#262B36]"
    />
  );
}

export function InvitesDialog({ locale, open, onClose }: { locale: Locale; open: boolean; onClose: () => void }) {
  const t = TRANSLATIONS[locale].account.invitesDialog;
  const ref = useRef<HTMLDialogElement>(null);
  const loginRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [invites, setInvites] = useState<Invite[] | null>(null);
  const [login, setLogin] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    const r = await fetch(API);
    if (!r.ok) throw new Error(String(r.status));
    setInvites((await r.json()).invites);
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setMessage(null);
      dialog.showModal();
      // React no escribe el atributo `autofocus` en el HTML: el foco inicial se pone a mano
      loginRef.current?.focus();
      load().catch(() => setMessage({ kind: 'error', text: t.genericError }));
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, load, t.genericError]);

  async function add(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, note }),
      });
      const body = await r.json().catch(() => ({}));
      if (r.status === 400) setMessage({ kind: 'error', text: t.invalidLogin });
      else if (!r.ok) setMessage({ kind: 'error', text: t.genericError });
      else {
        setMessage({ kind: 'ok', text: t.added.replace('{login}', body.login) });
        setLogin('');
        setNote('');
        await load();
      }
    } catch {
      setMessage({ kind: 'error', text: t.genericError });
    } finally {
      setBusy(false);
    }
  }

  async function remove(who: string) {
    setBusy(true);
    setMessage(null);
    try {
      const r = await fetch(`${API}?login=${encodeURIComponent(who)}`, { method: 'DELETE' });
      if (!r.ok) throw new Error(String(r.status));
      const body = await r.json();
      setMessage({ kind: 'ok', text: t.removed.replace('{login}', who).replace('{n}', String(body.closedSessions)) });
      await load();
    } catch {
      setMessage({ kind: 'error', text: t.genericError });
    } finally {
      setBusy(false);
    }
  }

  const field =
    'h-10 w-full border border-[#D0D5DF] bg-white px-3 text-sm text-[#111318] outline-none focus-visible:border-[#9A7400] focus-visible:ring-2 focus-visible:ring-[#9A7400]/30 dark:border-[#262B36] dark:bg-[#0A0B0D] dark:text-[#F4F6F9] dark:focus-visible:border-[#F5C400]';

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      {...{ closedby: 'any' }}
      onClose={onClose}
      className="kadre-dialog m-auto w-[min(36rem,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] border border-[#D0D5DF] bg-[#F3F4F6] p-0 text-[#111318] dark:border-[#262B36] dark:bg-[#111318] dark:text-[#F4F6F9]"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#D0D5DF] px-5 py-4 dark:border-[#262B36]">
        <div>
          <h1 id={titleId} className="text-lg font-bold">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-[#4B5565] dark:text-[#9BA4B5]">{t.intro}</p>
        </div>
        <form method="dialog">
          <button
            type="submit"
            aria-label={t.close}
            className="cursor-pointer p-1 text-[#4B5565] hover:text-[#111318] dark:text-[#9BA4B5] dark:hover:text-[#F4F6F9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      </div>

      <form onSubmit={add} className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="grid gap-1 text-xs font-medium">
          {t.loginLabel}
          <input
            className={field}
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            placeholder={t.loginPlaceholder}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            ref={loginRef}
          />
        </label>
        <label className="grid gap-1 text-xs font-medium">
          {t.noteLabel}
          <input className={field} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePlaceholder} maxLength={200} />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="h-10 cursor-pointer bg-[#F5C400] px-4 text-sm font-semibold text-[#0A0B0D] hover:bg-[#FFD000] disabled:opacity-60"
        >
          {t.add}
        </button>
      </form>

      <p
        aria-live="polite"
        className={`min-h-5 px-5 text-sm ${message?.kind === 'error' ? 'text-[#B42318] dark:text-[#FF8A80]' : 'text-[#4B5565] dark:text-[#9BA4B5]'}`}
      >
        {message?.text}
      </p>

      <div className="px-5 pt-2 pb-5">
        {invites && invites.length === 0 ? <p className="text-sm text-[#4B5565] dark:text-[#9BA4B5]">{t.empty}</p> : null}
        {invites && invites.length > 0 ? (
          <ul className="divide-y divide-[#D0D5DF] border border-[#D0D5DF] bg-white dark:divide-[#262B36] dark:border-[#262B36] dark:bg-[#0A0B0D]">
            {invites.map((inv) => (
              <li key={inv.login} className="flex items-center gap-3 px-3 py-2">
                <InviteAvatar login={inv.login} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-sm">{inv.login}</p>
                  <p className="truncate text-xs text-[#4B5565] dark:text-[#9BA4B5]">
                    {inv.hasLoggedIn ? t.loggedIn : t.notYet}
                    {inv.note ? ` · ${inv.note}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => remove(inv.login)}
                  aria-label={t.removeLabel.replace('{login}', inv.login)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#D0D5DF] px-2.5 text-xs text-[#4B5565] hover:border-[#B42318] hover:text-[#B42318] disabled:opacity-60 dark:border-[#262B36] dark:text-[#9BA4B5] dark:hover:border-[#FF8A80] dark:hover:text-[#FF8A80]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.remove}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </dialog>
  );
}
