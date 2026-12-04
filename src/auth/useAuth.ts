/**
 * Estado de la sesión de KADRE en el navegador. Pregunta a /api/auth/me al cargar.
 * Si el backend no responde (o no está configurado), el inicio de sesión simplemente
 * no se ofrece: el configurador y el ZIP siguen funcionando igual.
 */
import { useCallback, useEffect, useState } from 'react';
import { DeployPlatform } from '../types/builder';

export interface AuthUser {
  id: number;
  login: string;
  name: string | null;
  avatarUrl: string | null;
  isAdmin: boolean;
  preferredPlatform: DeployPlatform | null;
}

export interface AuthState {
  status: 'loading' | 'ready';
  user: AuthUser | null;
  loginAvailable: boolean;
  logout: () => Promise<void>;
  /** Olvida la sesión en el navegador (el servidor ya la ha cerrado). */
  forget: () => void;
  /** Actualiza datos del usuario ya guardados en el servidor (p. ej. la plataforma preferida). */
  patchUser: (patch: Partial<AuthUser>) => void;
}

export const LOGIN_URL = '/api/auth/github';

export function useAuth(): AuthState {
  const [state, setState] = useState<{ status: 'loading' | 'ready'; user: AuthUser | null; loginAvailable: boolean }>({
    status: 'loading',
    user: null,
    loginAvailable: false,
  });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me', { headers: { Accept: 'application/json' } })
      .then((r) => (r.headers.get('content-type')?.includes('application/json') ? r.json() : null))
      .then((body) => {
        if (cancelled) return;
        setState({ status: 'ready', user: body?.user ?? null, loginAvailable: Boolean(body?.loginAvailable) });
      })
      .catch(() => !cancelled && setState({ status: 'ready', user: null, loginAvailable: false }));
    return () => {
      cancelled = true;
    };
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    setState((s) => ({ ...s, user: null }));
  }, []);

  const forget = useCallback(() => setState((s) => ({ ...s, user: null })), []);

  const patchUser = useCallback(
    (patch: Partial<AuthUser>) => setState((s) => (s.user ? { ...s, user: { ...s.user, ...patch } } : s)),
    []
  );

  return { ...state, logout, forget, patchUser };
}

/** Lee y quita de la URL el resultado del inicio de sesión (`?login=ok|not-invited|…`). */
export type LoginResult = 'ok' | 'notInvited' | 'cancelled' | 'error' | 'unavailable';

export function takeLoginResult(): { result: LoginResult; login: string | null } | null {
  const url = new URL(window.location.href);
  const raw = url.searchParams.get('login');
  if (!raw) return null;
  const map: Record<string, LoginResult> = {
    ok: 'ok',
    'not-invited': 'notInvited',
    cancelled: 'cancelled',
    error: 'error',
    unavailable: 'unavailable',
  };
  const asParam = url.searchParams.get('as');
  // solo un login con forma válida de GitHub; cualquier otra cosa se ignora
  const login = asParam && /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(asParam) ? asParam : null;
  url.searchParams.delete('login');
  url.searchParams.delete('as');
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  return map[raw] ? { result: map[raw], login } : null;
}
