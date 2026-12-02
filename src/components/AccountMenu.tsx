/**
 * Cuenta en la barra superior.
 * - Sin sesión: enlace «Entrar con GitHub» (solo si el backend ofrece el inicio de sesión).
 * - Con sesión: botón con el avatar que abre un menú (popover) con «Invitaciones» (admin) y «Cerrar sesión».
 * Menú: popover="auto" (cierre con Esc / clic fuera y foco devuelto por el navegador), flechas y
 * Home/End con `focusgroup` nativo o, donde no existe, con el respaldo de abajo.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Github, LogOut, Plug, Users } from 'lucide-react';
import { Locale, TRANSLATIONS } from '../i18n/translations';
import { AuthState, LOGIN_URL } from '../auth/useAuth';
import { InvitesDialog } from './InvitesDialog';

const hasFocusgroup = typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype;

const buttonBase =
  'inline-flex h-10 items-center gap-2 border border-[#D0D5DF] bg-white px-3 text-xs font-medium text-[#111318] transition-colors hover:border-[#9A7400] dark:border-[#262B36] dark:bg-[#111318] dark:text-[#F4F6F9] dark:hover:border-[#F5C400] whitespace-nowrap shrink-0 cursor-pointer';

export function AccountMenu({
  locale,
  auth,
  onOpenConnections,
}: {
  locale: Locale;
  auth: AuthState;
  onOpenConnections: () => void;
}) {
  const t = TRANSLATIONS[locale].account;
  const menuId = useId();
  const triggerId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const enterOnOpen = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const [invitesOpen, setInvitesOpen] = useState(false);

  // aria-expanded y foco al abrir con teclado: siempre desde el evento `toggle`
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const onToggle = (e: Event) => {
      const open = (e as ToggleEvent).newState === 'open';
      setExpanded(open);
      if (open && enterOnOpen.current) items()[0]?.focus();
      enterOnOpen.current = false;
    };
    menu.addEventListener('toggle', onToggle);
    return () => menu.removeEventListener('toggle', onToggle);
  });

  if (auth.status === 'loading') return null;

  if (!auth.user) {
    if (!auth.loginAvailable) return null;
    return (
      <a href={LOGIN_URL} className={buttonBase} title={t.login}>
        <Github className="h-3.5 w-3.5 text-[#9A7400] dark:text-[#F5C400]" aria-hidden="true" />
        <span className="hidden sm:inline">{t.loginShort}</span>
        <span className="sr-only sm:hidden">{t.login}</span>
      </a>
    );
  }

  const user = auth.user;
  function items(): HTMLButtonElement[] {
    return [...(menuRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])].filter((b) => !b.disabled);
  }
  function closeMenu() {
    menuRef.current?.hidePopover();
    triggerRef.current?.focus({ focusVisible: false } as FocusOptions);
  }

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        popoverTarget={menuId}
        aria-haspopup="menu"
        aria-expanded={expanded}
        title={`${t.signedInAs} ${user.login}`}
        className={`${buttonBase} px-1.5 sm:px-2.5 ${expanded ? 'border-[#9A7400] dark:border-[#F5C400]' : ''}`}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown') return;
          e.preventDefault();
          if (expanded) items()[0]?.focus();
          else {
            enterOnOpen.current = true;
            e.currentTarget.click();
          }
        }}
        onPointerDown={() => (enterOnOpen.current = false)}
        onKeyUp={(e) => {
          // Enter/Espacio abren con su clic nativo: marcar para entrar en el menú
          if (e.key === 'Enter' || e.key === ' ') enterOnOpen.current = true;
        }}
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" className="h-6 w-6 rounded-full" referrerPolicy="no-referrer" />
        ) : (
          <Github className="h-4 w-4" aria-hidden="true" />
        )}
        <span className="hidden max-w-[10rem] truncate sm:inline">{user.login}</span>
        <span className="sr-only">{t.menuLabel}</span>
      </button>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        className="kadre-account-menu m-0 min-w-[14rem] border border-[#D0D5DF] bg-white p-1 text-sm text-[#111318] shadow-lg dark:border-[#262B36] dark:bg-[#111318] dark:text-[#F4F6F9]"
      >
        <p className="px-3 pt-2 pb-1 text-xs text-[#4B5565] dark:text-[#9BA4B5]">
          {t.signedInAs} <strong className="font-semibold text-[#111318] dark:text-[#F4F6F9]">{user.login}</strong>
          {user.isAdmin ? <span className="ml-1 font-mono text-[10px] uppercase text-[#9A7400] dark:text-[#F5C400]">· {t.admin}</span> : null}
        </p>
        <hr className="my-1 border-[#D0D5DF] dark:border-[#262B36]" />
        <div
          {...{ focusgroup: 'menu nomemory' }}
          role={hasFocusgroup ? undefined : 'menu'}
          aria-labelledby={triggerId}
          onKeyDown={(e) => {
            if (hasFocusgroup || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
            const list = items();
            const i = list.indexOf(document.activeElement as HTMLButtonElement);
            if (i < 0) return;
            const next =
              e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : (i + (e.key === 'ArrowUp' ? -1 : 1) + list.length) % list.length;
            e.preventDefault();
            list[next].focus({ preventScroll: true });
          }}
          onPointerMove={(e) => {
            const item = (e.target as HTMLElement).closest('button');
            if (item && document.activeElement !== item) item.focus({ preventScroll: true });
          }}
        >
          <button
            type="button"
            role={hasFocusgroup ? undefined : 'menuitem'}
            className="kadre-menu-item"
            onClick={() => {
              closeMenu();
              onOpenConnections();
            }}
          >
            <Plug className="h-4 w-4" aria-hidden="true" />
            {t.connections}
          </button>
          {user.isAdmin ? (
            <button
              type="button"
              role={hasFocusgroup ? undefined : 'menuitem'}
              className="kadre-menu-item"
              onClick={() => {
                closeMenu();
                setInvitesOpen(true);
              }}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              {t.invites}
            </button>
          ) : null}
          <button
            type="button"
            role={hasFocusgroup ? undefined : 'menuitem'}
            className="kadre-menu-item"
            onClick={() => {
              closeMenu();
              void auth.logout();
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t.logout}
          </button>
        </div>
      </div>
      {user.isAdmin ? <InvitesDialog locale={locale} open={invitesOpen} onClose={() => setInvitesOpen(false)} /> : null}
    </>
  );
}
