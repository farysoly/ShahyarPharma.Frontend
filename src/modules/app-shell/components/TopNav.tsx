import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { NavIcon } from './icons';
import type { GroupedNav } from './nav-groups';
import { NavGroupMenu } from './NavGroupMenu';

interface TopNavProps {
  readonly groups: readonly GroupedNav[];
  readonly pathname: string;
}

export function TopNav({ groups, pathname }: TopNavProps) {
  const { t } = useTranslation();
  const home = pathname === '/';
  return (
    <nav
      className="flex flex-wrap items-center gap-0.5 px-3 pb-2 pt-0.5 sm:gap-1 sm:px-5"
      aria-label={t('app.menu')}
    >
      <Link
        to="/"
        className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium ${
          home ? 'nav-group-trigger-active' : 'nav-group-trigger'
        }`}
      >
        <NavIcon name="home" width={15} height={15} />
        {t('nav.home')}
      </Link>
      {groups.map((g) => (
        <NavGroupMenu key={g.group.id} group={g} pathname={pathname} />
      ))}
    </nav>
  );
}
