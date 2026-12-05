import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { iconForPath, NavIcon } from './icons';
import { faDigits, isActivePath, type GroupedNav } from './nav-groups';

interface CollapsedMegaMenuProps {
  readonly groups: readonly GroupedNav[];
  readonly pathname: string;
  readonly onNavigate: () => void;
}

export function CollapsedMegaMenu({ groups, pathname, onNavigate }: CollapsedMegaMenuProps) {
  const { t } = useTranslation();
  return (
    <div
      className="absolute top-full z-40 mt-1.5 min-w-[22rem] overflow-hidden rounded-xl border shadow-2xl"
      style={{ backgroundColor: 'var(--popover)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
    >
      <div className="max-h-[70vh] overflow-y-auto p-2">
        {groups.map((g) => (
          <section key={g.group.id} className="mb-2 last:mb-0">
            <div className="mb-1 flex items-center gap-2 px-1.5 py-1">
              <span className={`nav-group-badge nav-tone-${g.group.tone}`}>{faDigits(g.group.number)}</span>
              <span className={`nav-group-tile nav-tone-${g.group.tone} !size-6`}>
                <NavIcon name={g.group.icon} width={13} height={13} />
              </span>
              <span className="text-[11.5px] font-semibold">{t(g.group.labelKey)}</span>
              {g.group.stepRange !== '' && (
                <span className="text-[10px] text-muted-foreground" dir="ltr">
                  {g.group.stepRange}
                </span>
              )}
            </div>
            <ul className="grid gap-0.5">
              {g.items.map((item) => {
                const active = isActivePath(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={onNavigate}
                      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] ${
                        active ? 'nav-item-active' : 'hover:bg-muted/70'
                      }`}
                    >
                      <span className={`size-1.5 shrink-0 rounded-full nav-tone-dot-${g.group.tone}`} />
                      <NavIcon
                        name={iconForPath(item.to)}
                        width={14}
                        height={14}
                        className="text-muted-foreground"
                      />
                      {t(item.labelKey)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
