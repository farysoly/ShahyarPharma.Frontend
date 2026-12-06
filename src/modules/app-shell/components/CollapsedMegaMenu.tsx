import { useTranslation } from 'react-i18next';

import { NavIcon } from './icons';
import { NavMenuItems } from './NavMenuItems';
import { type GroupedNav } from './nav-groups';

interface CollapsedMegaMenuProps {
  readonly groups: readonly GroupedNav[];
  readonly pathname: string;
  readonly onNavigate: () => void;
}

export function CollapsedMegaMenu({ groups, pathname, onNavigate }: CollapsedMegaMenuProps) {
  const { t } = useTranslation();
  return (
    <div
      className="absolute top-full z-50 mt-1.5 min-w-[22rem] overflow-hidden rounded-xl border shadow-2xl"
      style={{
        backgroundColor: 'var(--popover)',
        borderColor: 'var(--border)',
        color: 'var(--foreground)',
      }}
    >
      <div className="max-h-[70vh] overflow-y-auto p-2">
        {groups.map((g) => (
          <section key={g.group.id} className="mb-2 last:mb-0">
            <div className="mb-1 flex items-center gap-2 px-1.5 py-1">
              <span className={`nav-group-tile nav-tone-${g.group.tone} !size-6`}>
                <NavIcon name={g.group.icon} width={13} height={13} />
              </span>
              <span className="text-[11.5px] font-semibold">{t(g.group.labelKey)}</span>
            </div>
            <NavMenuItems items={g.items} pathname={pathname} onNavigate={onNavigate} />
          </section>
        ))}
      </div>
    </div>
  );
}
