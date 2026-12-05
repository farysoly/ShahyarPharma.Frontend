export type IconName =
  | 'home'
  | 'search'
  | 'sun'
  | 'moon'
  | 'logout'
  | 'user'
  | 'menu'
  | 'chevron'
  | 'chevronStart'
  | 'folder'
  | 'layers'
  | 'shield'
  | 'settings'
  | 'clipboard'
  | 'factory'
  | 'mps'
  | 'bom'
  | 'mrp'
  | 'purchase'
  | 'receipt'
  | 'lot'
  | 'dispense'
  | 'production'
  | 'ipqc'
  | 'oos'
  | 'release'
  | 'exit'
  | 'trace';

const PATHS: Record<IconName, string> = {
  home: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  search: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
  sun: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z',
  moon: 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z',
  logout: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  user: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  chevron: 'M19 9l-7 7-7-7',
  chevronStart: 'M15 19l-7-7 7-7',
  folder: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z',
  layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  settings:
    'M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z',
  clipboard:
    'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  factory: 'M3 21h18M5 21V10l4 3V10l4 3V8l6-3v16',
  mps: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  bom: 'M4 5h6v6H4V5zm10 0h6v6h-6V5zM9 15h6v6H9v-6zM7 11v4m10-4v4M12 11v4',
  mrp: 'M9 19v-6H5v6h4zm5 0V9h-4v10h4zm5 0V5h-4v14h4z',
  purchase: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
  receipt: 'M3 4h13v12H3V4zm13 4h5l3 3v5h-8V8zM8 21a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4z',
  lot: 'M21 8l-9-5-9 5 9 5 9-5zm-9 5v8m-9-8v8l9 5 9-5V13',
  dispense: 'M12 3v6m0 0L8 13h8l-4-4zm-6 8h12v2a4 4 0 01-4 4h-4a4 4 0 01-4-4v-2z',
  production: 'M4 21V10l5 3V8l6 3V5l5 2v14H4z',
  ipqc: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  oos: 'M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z',
  release:
    'M8 11V7a4 4 0 014-4 4 4 0 014 4m-8 4H6a2 2 0 00-2 2v6a2 2 0 002 2h12a2 2 0 002-2v-6a2 2 0 00-2-2H8z',
  exit: 'M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4',
  trace: 'M12 21s-7-5.5-7-11a7 7 0 1114 0c0 5.5-7 11-7 11zm0-8a3 3 0 100-6 3 3 0 000 6z',
};

const ROUTE_ICONS: readonly [string, IconName][] = [
  ['/planning/mps', 'mps'],
  ['/master-data/boms', 'bom'],
  ['/mrp', 'mrp'],
  ['/purchasing', 'purchase'],
  ['/receiving', 'receipt'],
  ['/inventory/dispensing', 'dispense'],
  ['/inventory/lots', 'lot'],
  ['/inventory', 'lot'],
  ['/quality-control/oos', 'oos'],
  ['/quality-control', 'clipboard'],
  ['/production', 'production'],
  ['/ipqc', 'ipqc'],
  ['/quality-assurance/release', 'release'],
  ['/finished-goods/exit-requests', 'exit'],
  ['/finished-goods/delivery-notes', 'exit'],
  ['/finished-goods', 'lot'],
  ['/traceability', 'trace'],
  ['/quality-assurance', 'shield'],
  ['/planning', 'mps'],
  ['/settings', 'settings'],
  ['/reference', 'settings'],
  ['/master-data', 'layers'],
];

export function iconForPath(path: string): IconName {
  const hit = ROUTE_ICONS.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return hit?.[1] ?? 'folder';
}

export function NavIcon({
  name,
  className,
  width = 18,
  height = 18,
}: {
  readonly name: IconName;
  readonly className?: string;
  readonly width?: number;
  readonly height?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      width={width}
      height={height}
      className={className}
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
