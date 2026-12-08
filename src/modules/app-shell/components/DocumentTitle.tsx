import { useRouterState } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import type { NavItem } from '@shahyar/lib';

import { titleKeyForPath } from './nav-groups';

/** Sets the browser tab to «نام منو | شهیار فارما» so open tabs are distinguishable. */
export function DocumentTitle({ nav }: { readonly nav: readonly NavItem[] }) {
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const key = titleKeyForPath(pathname, nav);
  const app = t('app.title');
  const page = key === undefined ? undefined : t(key);
  useEffect(() => {
    document.title = page === undefined || page === app ? app : `${page} | ${app}`;
  }, [app, page]);
  return null;
}
