import type { NavItem } from '@shahyar/lib';

import type { IconName } from './icons';

export type NavTone = 'info' | 'warning' | 'danger' | 'success' | 'violet' | 'muted';

export interface NavGroupDef {
  readonly id: string;
  readonly labelKey: string;
  readonly prefixes: readonly string[];
  readonly icon: IconName;
  readonly number: number;
  readonly tone: NavTone;
  readonly stepRange: string;
}

export const NAV_GROUPS: readonly NavGroupDef[] = [
  {
    id: 'planning',
    labelKey: 'navGroup.planning',
    prefixes: ['/planning', '/mrp', '/purchasing'],
    icon: 'clipboard',
    number: 1,
    tone: 'info',
    stepRange: '#۱–۱۱',
  },
  {
    id: 'warehouse',
    labelKey: 'navGroup.warehouse',
    prefixes: ['/receiving', '/inventory'],
    icon: 'layers',
    number: 2,
    tone: 'warning',
    stepRange: '#۱۲–۱۸',
  },
  {
    id: 'quality',
    labelKey: 'navGroup.quality',
    prefixes: ['/quality-control'],
    icon: 'shield',
    number: 3,
    tone: 'danger',
    stepRange: '#۱۹–۲۴',
  },
  {
    id: 'production',
    labelKey: 'navGroup.production',
    prefixes: ['/production', '/ipqc'],
    icon: 'factory',
    number: 4,
    tone: 'success',
    stepRange: '#۲۵–۳۲',
  },
  {
    id: 'assurance',
    labelKey: 'navGroup.assurance',
    prefixes: ['/quality-assurance', '/finished-goods', '/traceability'],
    icon: 'shield',
    number: 5,
    tone: 'violet',
    stepRange: '#۳۳–۴۰',
  },
  {
    id: 'settings',
    labelKey: 'navGroup.settings',
    prefixes: [],
    icon: 'settings',
    number: 6,
    tone: 'muted',
    stepRange: '',
  },
];

export interface GroupedNav {
  readonly group: NavGroupDef;
  readonly items: readonly NavItem[];
}

export function isActivePath(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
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

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function faDigits(n: number): string {
  const src = String(n);
  let out = '';
  for (let i = 0; i < src.length; i += 1) {
    const digit = FA_DIGITS[src.charCodeAt(i) - 48];
    out += digit ?? src.charAt(i);
  }
  return out;
}
