'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { forgetCatchUp } from '@/components/notifications/catch-up-session';
import type { IAuthContext, IAuthState, ILoginDto, IUser } from '@/interfaces';
import { AuthErrorCodeEnum, AuthStatusEnum, UserRoleEnum } from '@/enum';
import authService from '@/helpers/auth.service';
import { api } from '@/helpers/axios';
import { mustChoosePassword, signInDestination } from '@/helpers/next-path';
import { roleInGroup } from '@/helpers/role-groups';
import tokenStore from '@/helpers/tokens';
import { extractErrorCode, extractErrorMessage } from '@/helpers/errors';

const AuthContext = createContext<IAuthContext | null>(null);

const VIEW_AS_KEY = 'metis.viewAsRole';

const readViewAs = (): UserRoleEnum | null => {
  if (typeof window === 'undefined') return null;
  const stored = window.sessionStorage.getItem(VIEW_AS_KEY);
  return Object.values(UserRoleEnum).find((r) => r === stored) ?? null;
};

const INITIAL_STATE: IAuthState = {
  status: AuthStatusEnum.IDLE,
  user: null,
  error: null,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<IAuthState>(INITIAL_STATE);
  const bootstrapped = useRef(false);
  const [viewAs, setViewAs] = useState<UserRoleEnum | null>(readViewAs);

  const viewAsRole = useCallback((role: UserRoleEnum | null) => {
    if (role) window.sessionStorage.setItem(VIEW_AS_KEY, role);
    else window.sessionStorage.removeItem(VIEW_AS_KEY);
    setViewAs(role);
  }, []);

  const isAdminUser = roleInGroup(state.user?.role, 'ADMINS');
  const effectiveRole = state.user ? (isAdminUser && viewAs ? viewAs : state.user.role) : null;
  const isRolePicked = !isAdminUser || viewAs !== null;

  const isAuthenticated = state.status === AuthStatusEnum.AUTHENTICATED;
  const isLoading = state.status === AuthStatusEnum.IDLE || state.status === AuthStatusEnum.LOADING;

  const bootstrap = useCallback(async () => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;

    if (!tokenStore.hasSession()) {
      setState({ status: AuthStatusEnum.UNAUTHENTICATED, user: null, error: null });
      return;
    }

    setState((s) => ({ ...s, status: AuthStatusEnum.LOADING }));
    try {
      if (!tokenStore.getAccessToken()) {
        await authService.refresh();
      }
      const user = await authService.me();
      setState({ status: AuthStatusEnum.AUTHENTICATED, user, error: null });
    } catch {
      tokenStore.clear();
      setState({ status: AuthStatusEnum.UNAUTHENTICATED, user: null, error: null });
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  // The API refuses everything but signing out and choosing a password while the password is temporary;
  // flagging the user lets the password gate take them to the new-password page from wherever they are.
  useEffect(() => {
    const interceptor = api.interceptors.response.use(undefined, (error: unknown) => {
      if (extractErrorCode(error) === AuthErrorCodeEnum.PASSWORD_CHANGE_REQUIRED) {
        setState((s) =>
          s.user && !mustChoosePassword(s.user) ? { ...s, user: { ...s.user, mustResetPassword: true } } : s,
        );
      }
      return Promise.reject(error);
    });
    return () => api.interceptors.response.eject(interceptor);
  }, []);

  const login = useCallback(
    async (dto: ILoginDto, next?: string | null): Promise<IUser> => {
      setState((s) => ({ ...s, status: AuthStatusEnum.LOADING, error: null }));
      try {
        const { tokens, user: account } = await authService.login(dto);
        const user = { ...account, mustResetPassword: Boolean(account.mustResetPassword || tokens.mustResetPassword) };
        viewAsRole(null);
        setState({ status: AuthStatusEnum.AUTHENTICATED, user, error: null });
        router.replace(signInDestination(user, next, false));
        return user;
      } catch (err: unknown) {
        const message = extractErrorMessage(err, 'Login failed');
        const error = { code: extractErrorCode(err), message };
        setState({ status: AuthStatusEnum.UNAUTHENTICATED, user: null, error });
        throw error;
      }
    },
    [router, viewAsRole],
  );

  const logout = useCallback(
    async (options?: { allDevices?: boolean }) => {
      await authService.logout(options?.allDevices);
      viewAsRole(null);
      forgetCatchUp();
      setState({ status: AuthStatusEnum.UNAUTHENTICATED, user: null, error: null });
      router.replace('/auth');
    },
    [router, viewAsRole],
  );

  const refreshUser = useCallback(async () => {
    try {
      const user = await authService.me();
      setState((s) => ({ ...s, user }));
      return user;
    } catch {
      return undefined;
    }
  }, []);

  const value = useMemo<IAuthContext>(
    () => ({
      ...state,
      isAuthenticated,
      isLoading,
      effectiveRole,
      isRolePicked,
      viewAsRole,
      login,
      logout,
      refreshUser,
    }),
    [state, isAuthenticated, isLoading, effectiveRole, isRolePicked, viewAsRole, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): IAuthContext {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
