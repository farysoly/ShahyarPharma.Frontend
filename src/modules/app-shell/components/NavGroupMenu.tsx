import { Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatInteger } from '@shahyar/lib';

import { iconForPath, NavIcon } from './icons';
import { isActivePath, type GroupedNav } from './nav-groups';

interface NavGroupMenuProps {
  readonly group: GroupedNav;
  readonly pathname: string;
}

export function NavGroupMenu({ group, pathname }: NavGroupMenuProps) {
  const { t } = useTranslation();
  const { group: def, items } = group;
  const active = items.some((i) => isActivePath(pathname, i.to));
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (ev: MouseEvent) => {
      const el = rootRef.current;
      if (el !== null && ev.target instanceof Node && !el.contains(ev.target)) setOpen(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => {
        setOpen(true);
      }}
      onMouseLeave={() => {
        setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => {
          setOpen(true);
        }}
        className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
          active || open ? 'nav-group-trigger-active' : 'nav-group-trigger'
        }`}
      >
        <NavIcon name={def.icon} width={15} height={15} className="opacity-90" />
        <span>{t(def.labelKey)}</span>
        <NavIcon name="chevron" width={12} height={12} className="opacity-60" />
      </button>
      {open ? (
        <div className="absolute top-full z-50 pt-1.5 start-0">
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
                  {t('nav.itemCount', { count: formatInteger(items.length) })}
                </div>
              </div>
            </div>
            <ul className="grid gap-0.5 p-1.5" role="menu">
              {items.map((item) => {
                const on = isActivePath(pathname, item.to);
                return (
                  <li key={item.to} role="none">
                    <Link
                      to={item.to}
                      role="menuitem"
                      onClick={() => {
                        setOpen(false);
                      }}
                      className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12.5px] ${
                        on ? 'nav-item-active' : 'hover:bg-muted/70'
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
      ) : null}
    </div>
  );
}
