import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { formatInteger } from '@shahyar/lib';

import { NavIcon } from './icons';
import { NavMenuItems } from './NavMenuItems';
import { isActivePath, type GroupedNav } from './nav-groups';

interface NavGroupMenuProps {
  readonly group: GroupedNav;
  readonly pathname: string;
}

function menuStart(rect: DOMRect): number {
  const rtl = document.documentElement.dir === 'rtl';
  return rtl ? window.innerWidth - rect.right : rect.left;
}

export function NavGroupMenu({ group, pathname }: NavGroupMenuProps) {
  const { t } = useTranslation();
  const { group: def, items } = group;
  const active = items.some((i) => isActivePath(pathname, i.to));
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; start: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef(0);
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
  }

  const openMenu = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
    }, 150);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const el = rootRef.current;
      if (el === null) return;
      const rect = el.getBoundingClientRect();
      setPos({ top: rect.bottom, start: menuStart(rect) });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (ev: MouseEvent) => {
      const node = ev.target;
      if (!(node instanceof Node)) return;
      if (rootRef.current?.contains(node) === true) return;
      if (menuRef.current?.contains(node) === true) return;
      setOpen(false);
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

  useEffect(
    () => () => {
      window.clearTimeout(closeTimer.current);
    },
    [],
  );

  return (
    <div ref={rootRef} className="relative" onMouseEnter={openMenu} onMouseLeave={scheduleClose}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => {
          window.clearTimeout(closeTimer.current);
          setOpen((was) => !was);
        }}
        className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
          active || open ? 'nav-group-trigger-active' : 'nav-group-trigger'
        }`}
      >
        <NavIcon name={def.icon} width={15} height={15} className="opacity-90" />
        <span>{t(def.labelKey)}</span>
        <NavIcon name="chevron" width={12} height={12} className="opacity-60" />
      </button>
      {open && pos !== null
        ? createPortal(
            <div
              ref={menuRef}
              className="fixed z-[80] pt-1.5"
              style={{ top: pos.top, insetInlineStart: pos.start }}
              onMouseEnter={openMenu}
              onMouseLeave={scheduleClose}
            >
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
                <NavMenuItems
                  items={items}
                  pathname={pathname}
                  onNavigate={() => {
                    setOpen(false);
                  }}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
