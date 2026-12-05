import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@shahyar/hooks';

import { BrandMark } from './BrandMark';
import { CollapsedMegaMenu } from './CollapsedMegaMenu';
import { NavIcon } from './icons';
import { trailFor, type GroupedNav } from './nav-groups';
import { UserMenu } from './UserMenu';

const iconBtn =
  'rounded-lg border border-white/12 bg-white/5 p-1.5 text-violet-200 transition-colors hover:bg-white/10';

interface HeaderBarProps {
  readonly groups: readonly GroupedNav[];
  readonly pathname: string;
  readonly navCollapsed: boolean;
  readonly onToggleNav: () => void;
  readonly onOpenSearch: () => void;
  readonly displayName: string;
  readonly onLogout: () => void;
  readonly busy: boolean;
}

/** Tier-1 utility bar from the design file: brand, breadcrumb, search, theme, collapse, user. */
export function HeaderBar({
  groups,
  pathname,
  navCollapsed,
  onToggleNav,
  onOpenSearch,
  displayName,
  onLogout,
  busy,
}: HeaderBarProps) {
  const { t } = useTranslation();
  const { theme, toggle } = useTheme();
  const trail = trailFor(pathname, groups);
  const [megaOpen, setMegaOpen] = useState(false);
  const dark = theme === 'dark';
  return (
    <div className={`flex items-center justify-between gap-3 px-4 sm:px-6 ${navCollapsed ? 'h-12' : 'h-14'}`}>
      <div className="flex min-w-0 items-center gap-3">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <BrandMark size={42} glow />
          <span className="hidden leading-tight sm:block">
            <span className="block text-[14px] font-bold tracking-tight text-white group-hover:text-violet-200">
              {t('app.title')}
            </span>
            <span className="flex items-center gap-1.5 text-[10.5px] text-sidebar-muted">
              <span className="size-1.5 rounded-full bg-teal-400" aria-hidden="true" />
              {t('app.subtitle')}
            </span>
          </span>
        </Link>
        {navCollapsed && (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setMegaOpen((o) => !o);
              }}
              className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium text-white hover:bg-white/10"
              style={{
                backgroundColor: megaOpen ? 'rgba(124, 101, 240, 0.28)' : 'rgba(255,255,255,0.06)',
                borderColor: 'rgba(255,255,255,0.14)',
              }}
            >
              <NavIcon name="menu" width={14} height={14} className="text-violet-300" />
              {t('app.menu')}
              <NavIcon name="chevron" width={14} height={14} className="opacity-70" />
            </button>
            {megaOpen && (
              <CollapsedMegaMenu
                groups={groups}
                pathname={pathname}
                onNavigate={() => {
                  setMegaOpen(false);
                }}
              />
            )}
          </div>
        )}
        <div className="hidden min-w-0 items-center gap-1.5 truncate border-s border-white/10 ps-3 text-[12px] lg:flex">
          {pathname === '/' ? (
            <span className="font-semibold text-white">{t('nav.home')}</span>
          ) : (
            <>
              {trail.group !== undefined && (
                <>
                  <span className="text-sidebar-muted">{t(trail.group.labelKey)}</span>
                  <NavIcon name="chevronStart" width={14} height={14} className="shrink-0 opacity-50" />
                </>
              )}
              <span className="truncate font-semibold text-white">
                {trail.item !== undefined ? t(trail.item.labelKey) : t('app.title')}
              </span>
            </>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden w-52 items-center justify-between gap-4 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-[12px] text-slate-300 transition-colors hover:border-violet-400/60 md:flex"
        >
          <span className="flex items-center gap-2">
            <NavIcon name="search" width={14} height={14} className="text-violet-300" />
            {t('app.searchQuick')}
          </span>
          <kbd dir="ltr" className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            Ctrl+K
          </kbd>
        </button>
        <button
          type="button"
          className={iconBtn}
          onClick={toggle}
          title={dark ? t('app.theme.light') : t('app.theme.dark')}
        >
          <NavIcon
            name={dark ? 'sun' : 'moon'}
            width={16}
            height={16}
            className={dark ? 'text-amber-300' : 'text-violet-200'}
          />
        </button>
        <button
          type="button"
          onClick={onToggleNav}
          className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11.5px] font-medium text-slate-200 hover:bg-white/10"
        >
          <NavIcon
            name="chevron"
            width={14}
            height={14}
            className={`text-violet-300 ${navCollapsed ? '' : 'rotate-180'}`}
          />
          <span className="hidden sm:inline">{navCollapsed ? t('app.expandNav') : t('app.collapseNav')}</span>
        </button>
        <UserMenu displayName={displayName} onLogout={onLogout} busy={busy} />
      </div>
    </div>
  );
}
