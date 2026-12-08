import type { NavItem } from '@shahyar/lib';

import type { IconName } from './icons';

export type NavTone = 'info' | 'warning' | 'danger' | 'success' | 'violet' | 'muted';

export interface NavGroupDef {
  readonly id: string;
  readonly labelKey: string;
  readonly prefixes: readonly string[];
  readonly icon: IconName;
  readonly tone: NavTone;
}

export const NAV_GROUPS: readonly NavGroupDef[] = [
  {
    id: 'planning',
    labelKey: 'navGroup.planning',
    prefixes: ['/planning', '/mrp', '/purchasing'],
    icon: 'clipboard',
    tone: 'info',
  },
  {
    id: 'warehouse',
    labelKey: 'navGroup.warehouse',
    prefixes: ['/receiving', '/inventory'],
    icon: 'layers',
    tone: 'warning',
  },
  {
    id: 'quality',
    labelKey: 'navGroup.quality',
    prefixes: ['/quality-control'],
    icon: 'shield',
    tone: 'danger',
  },
  {
    id: 'production',
    labelKey: 'navGroup.production',
    prefixes: ['/production', '/ipqc'],
    icon: 'factory',
    tone: 'success',
  },
  {
    id: 'assurance',
    labelKey: 'navGroup.assurance',
    prefixes: ['/quality-assurance', '/finished-goods', '/traceability'],
    icon: 'shield',
    tone: 'violet',
  },
  {
    id: 'settings',
    labelKey: 'navGroup.settings',
    prefixes: [],
    icon: 'settings',
    tone: 'muted',
  },
];

export interface GroupedNav {
  readonly group: NavGroupDef;
  readonly items: readonly NavItem[];
}

export function isActivePath(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function sectionForPath(path: string): string | undefined {
  if (
    path.startsWith('/planning/sales') ||
    path.startsWith('/planning/forecast') ||
    path.startsWith('/planning/parameters')
  ) {
    return 'nav.section.demand';
  }
  if (path.startsWith('/planning') || path.startsWith('/mrp')) {
    return 'nav.section.plan';
  }
  if (path.startsWith('/purchasing')) {
    return 'nav.section.buy';
  }
  if (path.startsWith('/receiving')) {
    return 'nav.section.receiving';
  }
  if (
    path.startsWith('/inventory/lots') ||
    path.startsWith('/inventory/locations') ||
    path.startsWith('/inventory/stock') ||
    path.startsWith('/inventory/opening')
  ) {
    return 'nav.section.stock';
  }
  if (path.startsWith('/inventory')) {
    return 'nav.section.dispense';
  }
  if (path.startsWith('/production')) {
    return 'nav.section.prod';
  }
  if (path.startsWith('/ipqc')) {
    return 'nav.section.ipqc';
  }
  if (path.startsWith('/finished-goods')) {
    return 'nav.section.fg';
  }
  if (path.startsWith('/quality-assurance') || path.startsWith('/traceability')) {
    return 'nav.section.qa';
  }
  if (path.startsWith('/master-data')) {
    return 'nav.section.master';
  }
  if (path.startsWith('/settings/users') || path.startsWith('/settings/roles')) {
    return 'nav.section.identity';
  }
  if (
    path.startsWith('/settings/number') ||
    path.startsWith('/settings/lookups') ||
    path.startsWith('/settings/unit')
  ) {
    return 'nav.section.ref';
  }
  if (path.startsWith('/settings')) {
    return 'nav.section.system';
  }
  return undefined;
}

function belongsTo(itemTo: string, group: NavGroupDef): boolean {
  return group.prefixes.some((p) => itemTo === p || itemTo.startsWith(`${p}/`));
}

export function groupNav(items: readonly NavItem[]): GroupedNav[] {
  const claimed = new Set<string>();
  const groups: GroupedNav[] = [];
  const pageItems = items.filter((i) => i.to !== '/');
  for (const group of NAV_GROUPS) {
    if (group.prefixes.length === 0) continue;
    const owned = pageItems.filter((i) => belongsTo(i.to, group));
    owned.forEach((i) => claimed.add(i.to));
    if (owned.length > 0) groups.push({ group, items: owned });
  }
  const rest = pageItems.filter((i) => !claimed.has(i.to));
  const catchAll = NAV_GROUPS.find((g) => g.prefixes.length === 0);
  if (rest.length > 0 && catchAll !== undefined) groups.push({ group: catchAll, items: rest });
  return groups;
}

export function trailFor(
  pathname: string,
  groups: readonly GroupedNav[],
): { group?: NavGroupDef; item?: NavItem } {
  for (const g of groups) {
    const item = g.items.find((i) => isActivePath(pathname, i.to));
    if (item !== undefined) return { group: g.group, item };
  }
  return {};
}

const TITLE_KEYS: Readonly<Record<string, string>> = {
  '/': 'nav.home',
  '/login': 'auth.login.title',
  '/setup': 'setup.title',
  '/profile': 'nav.profile',
  '/change-password': 'identity.changePassword.title',
};

/** i18n key for the browser tab: current menu item, or a known chrome page. */
export function titleKeyForPath(pathname: string, items: readonly NavItem[]): string | undefined {
  const extra = TITLE_KEYS[pathname];
  if (extra !== undefined) return extra;
  let best: NavItem | undefined;
  for (const item of items) {
    if (item.to === '/') continue;
    if (!isActivePath(pathname, item.to)) continue;
    if (best === undefined || item.to.length > best.to.length) best = item;
  }
  return best?.labelKey;
}
