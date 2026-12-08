import { FILLED_PATHS, type PageIconName } from './filled-paths';

export function FilledIcon({
  name,
  className,
  size = 24,
}: {
  readonly name: PageIconName;
  readonly className?: string;
  readonly size?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <path d={FILLED_PATHS[name]} />
    </svg>
  );
}

const ROUTE_ICONS: readonly [string, PageIconName][] = [
  ['/planning/sales-history', 'chart'],
  ['/planning/parameters', 'cog'],
  ['/planning/forecasts/workbench', 'clipboard'],
  ['/planning/forecasts', 'sparkles'],
  ['/planning/demand-signals', 'flag'],
  ['/planning/mps', 'calendar'],
  ['/planning/planned-batches', 'factory'],
  ['/mrp', 'chart'],
  ['/purchasing/requisitions', 'cart'],
  ['/purchasing/orders', 'document'],
  ['/receiving', 'receipt'],
  ['/inventory/lots', 'cube'],
  ['/inventory/locations', 'mapPin'],
  ['/inventory/stock', 'archive'],
  ['/inventory/opening-balance', 'box'],
  ['/inventory/material-requests', 'clipboard'],
  ['/inventory/dispensing', 'drop'],
  ['/inventory/dispense-tolerance', 'scale'],
  ['/quality-control/oos', 'exclamation'],
  ['/quality-control', 'flask'],
  ['/production/definitions', 'list'],
  ['/production/yield-settings', 'flag'],
  ['/production', 'factory'],
  ['/ipqc/decisions', 'clipboard'],
  ['/ipqc/effects', 'puzzle'],
  ['/ipqc', 'check'],
  ['/finished-goods/exit-requests', 'arrowOut'],
  ['/finished-goods/delivery-notes', 'truck'],
  ['/finished-goods', 'package'],
  ['/traceability', 'qr'],
  ['/quality-assurance', 'bell'],
  ['/master-data/items', 'tag'],
  ['/master-data/products', 'layers'],
  ['/master-data/boms', 'grid'],
  ['/master-data/suppliers', 'building'],
  ['/master-data/approved-sources', 'shield'],
  ['/master-data/specs', 'beaker'],
  ['/master-data/customers', 'users'],
  ['/settings/users', 'userCircle'],
  ['/settings/roles', 'lock'],
  ['/settings/number-series', 'list'],
  ['/settings/lookups', 'book'],
  ['/settings/units', 'cube'],
  ['/settings/unit-conversions', 'swap'],
  ['/settings/workflow', 'route'],
  ['/settings/audit', 'search'],
  ['/reference', 'cog'],
];

export function iconForPath(path: string): PageIconName {
  const hit = ROUTE_ICONS.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return hit?.[1] ?? 'document';
}

export type { PageIconName };
