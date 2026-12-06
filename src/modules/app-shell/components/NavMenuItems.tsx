import type { NavItem } from '@shahyar/lib';
import { Link } from '@tanstack/react-router';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import { FilledIcon, iconForPath } from '../../../shared/list';

import { isActivePath, sectionForPath } from './nav-groups';

export function NavMenuItems({
  items,
  pathname,
  onNavigate,
}: {
  readonly items: readonly NavItem[];
  readonly pathname: string;
  readonly onNavigate?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <ul className="grid gap-0.5 p-1.5" role="menu">
      {items.map((item, index) => {
        const section = sectionForPath(item.to);
        const previousItem = index === 0 ? undefined : items[index - 1];
        const previous = previousItem === undefined ? undefined : sectionForPath(previousItem.to);
        const showSection = section !== undefined && section !== previous;
        const on = isActivePath(pathname, item.to);
        return (
          <Fragment key={item.to}>
            {showSection ? (
              <li role="presentation" className="nav-section-label">
                {t(section)}
              </li>
            ) : null}
            <li role="none">
              <Link
                to={item.to}
                role="menuitem"
                onClick={onNavigate}
                className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12.5px] ${
                  on ? 'nav-item-active' : 'hover:bg-muted/70'
                }`}
              >
                <span className="nav-item-tile">
                  <FilledIcon name={iconForPath(item.to)} size={14} />
                </span>
                <span className="truncate">{t(item.labelKey)}</span>
              </Link>
            </li>
          </Fragment>
        );
      })}
    </ul>
  );
}
