import { Navigate, Outlet, useMatches, useNavigate, useRouterState } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { isApiError, onUnauthenticated } from '@shahyar/api';
import { Forbidden, PermissionsProvider } from '@shahyar/gmp';
import type { NavItem } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';

import { SuccessToastHost } from '../../../shared/ui';
import {
  useForgetShellSession,
  useShellLogout,
  useShellPermissions,
  useShellSession,
} from '../api/session';
import { SESSION_ENDED_REASON } from '../sessionEndedReason';
import { CommandPalette } from './CommandPalette';
import { groupNav } from './nav-groups';
import { HeaderBar } from './HeaderBar';
import { TopNav } from './TopNav';

/**
 * Signed-in chrome from the design file: deep navy-violet header + collapsible horizontal workflow nav.
 * Session, permissions and route gates stay the same (C0 §7, D-50).
 */
export function AppLayout({ nav }: { readonly nav: readonly NavItem[] }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const required = useMatches({
    select: (matches) =>
      matches.flatMap((m) => (m.staticData.permission === undefined ? [] : [m.staticData.permission])),
  });
  const session = useShellSession();
  const permissions = useShellPermissions(session.isSuccess);
  const logoutMutation = useShellLogout();
  const forget = useForgetShellSession();
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const sessionEndedRef = useRef(false);

  useEffect(
    () =>
      onUnauthenticated(() => {
        sessionEndedRef.current = true;
        setSessionEnded(true);
        forget();
        void navigate({ to: '/login', search: { reason: SESSION_ENDED_REASON } });
      }),
    [forget, navigate],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((p) => !p);
      }
      if (e.key === 'Escape') setCmdOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (
    sessionEnded ||
    sessionEndedRef.current ||
    (session.isError && isApiError(session.error) && session.error.status === 401)
  ) {
    return <Navigate to="/login" search={{ reason: SESSION_ENDED_REASON }} />;
  }
  if (session.isError) {
    return (
      <Alert variant="destructive" className="m-8 w-auto">
        {t('app.error')}
      </Alert>
    );
  }
  if (!session.isSuccess || permissions.isPending)
    return <Spinner className="p-8" label={t('app.loading')} />;

  if (session.data.user?.mustChangePassword === true && pathname !== '/change-password') {
    return <Navigate to="/change-password" />;
  }

  const granted = permissions.data ?? new Set<string>();
  const groups = groupNav(nav.filter((i) => i.permission === undefined || granted.has(i.permission)));
  const logout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => void navigate({ to: '/login', search: { reason: 'logged_out' } }),
    });
  };

  return (
    <PermissionsProvider permissions={granted}>
      <div className="flex min-h-svh flex-col bg-background text-[13.5px] leading-5">
        <header
          className="sticky top-0 z-50 shrink-0 overflow-visible text-sidebar-foreground shadow-md"
          style={{
            background: 'linear-gradient(180deg, var(--sidebar-start) 0%, var(--sidebar-end) 100%)',
            borderBottom: '1px solid var(--sidebar-border)',
          }}
        >
          <HeaderBar
            groups={groups}
            pathname={pathname}
            navCollapsed={navCollapsed}
            onToggleNav={() => {
              setNavCollapsed((c) => !c);
            }}
            onOpenSearch={() => {
              setCmdOpen(true);
            }}
            displayName={session.data.user?.displayName ?? ''}
            onLogout={logout}
            busy={logoutMutation.isPending}
          />
          {!navCollapsed && <TopNav groups={groups} pathname={pathname} />}
        </header>
        <div className="relative flex min-w-0 flex-1 flex-col">
          <div className="sp-ambient pointer-events-none absolute inset-x-0 top-0 z-0 h-72" />
          <main className="relative z-[1] min-w-0 flex-1 p-5 sm:p-6">
            <div className="mx-auto max-w-[1920px]">
              {required.every((p) => granted.has(p)) ? <Outlet /> : <Forbidden />}
            </div>
          </main>
        </div>
        {cmdOpen && (
          <CommandPalette
            groups={groups}
            onClose={() => {
              setCmdOpen(false);
            }}
          />
        )}
        <SuccessToastHost />
      </div>
    </PermissionsProvider>
  );
}
