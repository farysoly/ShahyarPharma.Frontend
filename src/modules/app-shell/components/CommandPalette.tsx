import { Link } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { NavIcon } from './icons';
import type { GroupedNav } from './nav-groups';

interface CommandPaletteProps {
  readonly groups: readonly GroupedNav[];
  readonly onClose: () => void;
}

/** Ctrl+K jump list from the design file, over the real permitted menu (no mock pages). */
export function CommandPalette({ groups, onClose }: CommandPaletteProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const items = useMemo(() => {
    const flat = [
      { to: '/', label: t('nav.home'), group: t('nav.home') },
      ...groups.flatMap((g) =>
        g.items.map((i) => ({ to: i.to, label: t(i.labelKey), group: t(g.group.labelKey) })),
      ),
    ];
    const q = query.trim();
    if (q === '') return flat.slice(0, 10);
    return flat.filter((x) => x.label.includes(q) || x.group.includes(q) || x.to.includes(q));
  }, [groups, query, t]);
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-[1px]"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border shadow-2xl"
        style={{ backgroundColor: 'var(--popover)', borderColor: 'var(--border)' }}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div
          className="flex items-center gap-2.5 border-b px-4 py-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <NavIcon name="search" width={16} height={16} className="text-violet-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            placeholder={t('app.searchPlaceholder')}
            className="w-full bg-transparent text-[13.5px] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded border px-1.5 py-0.5 text-[11px]"
            style={{ borderColor: 'var(--border)' }}
          >
            ESC
          </button>
        </div>
        <div className="max-h-72 space-y-0.5 overflow-y-auto p-2">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] hover:bg-violet-500/10"
            >
              <span>{item.label}</span>
              <span className="text-[11px] text-muted-foreground">{item.group}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
