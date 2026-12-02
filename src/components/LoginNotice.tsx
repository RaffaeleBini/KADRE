import { useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { LoginResult, takeLoginResult } from '../auth/useAuth';

/** Aviso tras volver de GitHub. Lee `?login=` una sola vez y lo quita de la URL. */
export function LoginNotice({ locale }: { locale: Locale }) {
  const [notice, setNotice] = useState<{ result: LoginResult; login: string | null } | null>(() => takeLoginResult());
  if (!notice) return null;
  const t = TRANSLATIONS[locale].account.notice;
  const text = t[notice.result].replace('{login}', notice.login ?? '');
  const ok = notice.result === 'ok';
  return (
    <div
      role="status"
      className={`mx-auto mt-4 flex w-[calc(100%-3rem)] max-w-[1392px] items-start gap-3 border px-4 py-3 text-sm ${
        ok
          ? 'border-[#9A7400]/40 bg-[#F5C400]/10 text-[#111318] dark:border-[#F5C400]/40 dark:text-[#F4F6F9]'
          : 'border-[#D0D5DF] bg-white text-[#111318] dark:border-[#262B36] dark:bg-[#111318] dark:text-[#F4F6F9]'
      }`}
    >
      {ok ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7400] dark:text-[#F5C400]" aria-hidden="true" />
      ) : (
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4B5565] dark:text-[#9BA4B5]" aria-hidden="true" />
      )}
      <p className="flex-1">{text}</p>
      <button
        type="button"
        onClick={() => setNotice(null)}
        aria-label={t.dismiss}
        className="shrink-0 cursor-pointer text-[#4B5565] hover:text-[#111318] dark:text-[#9BA4B5] dark:hover:text-[#F4F6F9]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
