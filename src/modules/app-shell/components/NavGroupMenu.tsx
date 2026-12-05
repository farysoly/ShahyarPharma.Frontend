import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { iconForPath, NavIcon } from './icons';
import { faDigits, isActivePath, type GroupedNav } from './nav-groups';

interface NavGroupMenuProps {
  readonly group: GroupedNav;
  readonly pathname: string;
}

export function NavGroupMenu({ group, pathname }: NavGroupMenuProps) {
  const { t } = useTranslation();
  const { group: def, items } = group;
  const open = items.some((i) => isActivePath(pathname, i.to));
  return (
    <div className="group relative">
      <button
        type="button"
        className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
          open ? 'nav-group-trigger-active' : 'nav-group-trigger'
        }`}
      >
        <span className={`nav-group-badge nav-tone-${def.tone}`}>{faDigits(def.number)}</span>
        <NavIcon name={def.icon} width={15} height={15} className="opacity-90" />
        <span>{t(def.labelKey)}</span>
        {def.stepRange !== '' && (
          <span className="hidden text-[10px] font-normal opacity-70 xl:inline" dir="ltr">
            {def.stepRange}
          </span>
        )}
        <NavIcon name="chevron" width={12} height={12} className="opacity-60" />
      </button>
      <div className="invisible absolute top-full z-40 pt-1.5 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div
          className="min-w-[20rem] overflow-hidden rounded-xl border shadow-2xl"
          style={{
            backgroundColor: 'var(--popover)',
            borderColor: 'var(--border)',
            color: 'var(--foreground)',
          }}
        >
          <div className={`flex items-center gap-3 border-b px-3 py-2.5 nav-tone-head-${def.tone}`}>
            <span className={`nav-group-tile nav-tone-${def.tone}`}>
              <NavIcon name={def.icon} width={18} height={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold">{t(def.labelKey)}</div>
              <div className="text-[11px] text-muted-foreground">
                {t('nav.itemCount', { count: faDigits(items.length) })}
                {def.stepRange !== '' ? ` · ${def.stepRange}` : ''}
              </div>
            </div>
          </div>
          <ul className="grid gap-0.5 p-1.5">
            {items.map((item) => {
              const active = isActivePath(pathname, item.to);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12.5px] ${
                      active ? 'nav-item-active' : 'hover:bg-muted/70'
                    }`}
                  >
                    <span className={`size-1.5 shrink-0 rounded-full nav-tone-dot-${def.tone}`} />
                    <NavIcon
                      name={iconForPath(item.to)}
                      width={15}
                      height={15}
                      className="shrink-0 text-muted-foreground"
                    />
                    <span className="truncate">{t(item.labelKey)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
