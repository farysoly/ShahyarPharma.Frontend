import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { getCsrfToken, http, setCsrfToken } from '@shahyar/api';

function dropSessionCache(queryClient: QueryClient): void {
  setCsrfToken(null);
  void queryClient.cancelQueries();
  queryClient.clear();
}

// The shell reads the platform's identity endpoints through the shared `http` (cookie session, CSRF, 401 handling) and the
// SAME query keys as @shahyar/identity-access, whose login page fills this cache: both sides share one session. The
// platform does not export its session hooks, and its layout is not themable, hence this thin copy.
const ME_KEY = ['identity-access', 'me'] as const;
const PERMISSIONS_KEY = ['identity-access', 'me', 'permissions'] as const;

export interface ShellUser {
  readonly id: number;
  readonly userName: string;
  readonly displayName: string;
  readonly mustChangePassword: boolean;
  readonly lastLoginAtUtc: string | null;
  readonly pinSet: boolean;
  readonly pinMustChange: boolean;
  readonly pinExpiresAtUtc: string | null;
  readonly pinLockoutEndUtc: string | null;
}

interface ShellSession {
  readonly user?: ShellUser;
  readonly csrfToken?: string;
}

/** @ui-hook — true when `userId` is the signed-in shell user. */
export function useIsCurrentUser(userId: number | null | undefined): boolean {
  const session = useShellSession();
  const currentId = session.data?.user?.id;
  return currentId !== undefined && userId !== undefined && userId !== null && currentId === userId;
}

/** @ui-hook — shell wrapper over the platform's identity_access_getMe (same query key; no new endpoint). */
export function useShellSession() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async ({ signal }) => {
      const session = await http<ShellSession>('/v1/identity-access/me', { signal });
      setCsrfToken(session.csrfToken ?? null);
      return session;
    },
    retry: false,
    staleTime: 60_000,
  });
}

/** @ui-hook — shell wrapper over the platform's identity_access_getMyPermissions (same query key). */
export function useShellPermissions(enabled: boolean) {
  return useQuery({
    queryKey: PERMISSIONS_KEY,
    queryFn: ({ signal }) => http<string[]>('/v1/identity-access/me/permissions', { signal }),
    enabled,
    staleTime: 5 * 60_000,
    select: (codes: readonly string[]): ReadonlySet<string> => new Set(codes),
  });
}

/** @ui-hook — shell wrapper over the platform's identity_access_login (anonymous CSRF first, same query keys). */
export function useShellLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (command: { readonly userName: string; readonly password: string }) => {
      if (getCsrfToken() === null) {
        const csrf = await http<{ csrfToken?: string }>('/v1/identity-access/auth/csrf');
        setCsrfToken(csrf.csrfToken ?? null);
      }
      const session = await http<ShellSession>('/v1/identity-access/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(command),
      });
      setCsrfToken(session.csrfToken ?? null);
      return session;
    },
    onSuccess: (session) => {
      queryClient.setQueryData(ME_KEY, session);
      void queryClient.invalidateQueries({ queryKey: PERMISSIONS_KEY });
    },
  });
}

/** @ui-hook — shell wrapper over the platform's identity_access_logout. */
export function useShellLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => http<unknown>('/v1/identity-access/auth/logout', { method: 'POST' }),
    onSettled: () => {
      dropSessionCache(queryClient);
    },
  });
}

async function endShellSession(queryClient: QueryClient): Promise<void> {
  try {
    if (getCsrfToken() === null) {
      const csrf = await http<{ csrfToken?: string }>('/v1/identity-access/auth/csrf');
      setCsrfToken(csrf.csrfToken ?? null);
    }
    await http('/v1/identity-access/auth/logout', { method: 'POST' });
  } catch {
    /* already ended */
  } finally {
    dropSessionCache(queryClient);
  }
}

/** @ui-hook — CSRF if needed, then platform identity_access_logout. */
export function useEndShellSession() {
  const queryClient = useQueryClient();
  return useCallback(() => endShellSession(queryClient), [queryClient]);
}

/** @ui-hook — what to do when any request reports the session is gone. */
export function useForgetShellSession() {
  const queryClient = useQueryClient();
  return useCallback(() => {
    dropSessionCache(queryClient);
  }, [queryClient]);
}
