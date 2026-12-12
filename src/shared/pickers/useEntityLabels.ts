import { useCallback, useMemo } from 'react';

import { entityLabel } from '../labels';
import { usePickerItemsByIds } from './api/items';
import { usePickerSuppliers, usePickerSuppliersByIds } from './api/partners';
import { usePickerPurchaseOrders, usePickerPurchaseOrdersByIds } from './api/purchasing';

const MISSING = '—';

function uniqueIds(ids: readonly number[] | undefined): number[] {
  if (ids === undefined || ids.length === 0) return [];
  const seen = new Set<number>();
  const out: number[] = [];
  for (const id of ids) {
    if (id <= 0 || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

function displayLabel(name: string | null | undefined, code?: string | null): string {
  const text = entityLabel(name, code);
  return text === '' ? MISSING : text;
}

function listedIds(items: readonly { readonly id: number }[] | undefined): ReadonlySet<number> {
  const set = new Set<number>();
  for (const row of items ?? []) set.add(row.id);
  return set;
}

function missingIds(wanted: readonly number[], listed: ReadonlySet<number>, listReady: boolean): number[] {
  if (!listReady) return [];
  return wanted.filter((id) => !listed.has(id));
}

export function useEntityLabels(ids: {
  readonly itemIds?: readonly number[];
  readonly supplierIds?: readonly number[];
  readonly purchaseOrderIds?: readonly number[];
}): {
  readonly itemLabel: (id: number | null | undefined) => string;
  readonly itemName: (id: number | null | undefined) => string | null;
  readonly itemTitle: (id: number | null | undefined) => string | null;
  readonly itemCode: (id: number | null | undefined) => string | null;
  readonly itemLabelsPending: boolean;
  readonly supplierLabel: (id: number | null | undefined) => string;
  readonly purchaseOrderLabel: (id: number | null | undefined) => string;
  readonly purchaseOrderNumber: (id: number | null | undefined) => string | null;
} {
  const itemIds = uniqueIds(ids.itemIds);
  const supplierIds = uniqueIds(ids.supplierIds);
  const orderIds = uniqueIds(ids.purchaseOrderIds);
  const itemLookups = usePickerItemsByIds(itemIds, itemIds.length > 0);
  const suppliers = usePickerSuppliers(undefined, supplierIds.length > 0);
  const orders = usePickerPurchaseOrders(undefined, orderIds.length > 0);
  const missingSupplierIds = missingIds(
    supplierIds,
    listedIds(suppliers.data?.items),
    suppliers.isSuccess || suppliers.isError,
  );
  const missingOrderIds = missingIds(
    orderIds,
    listedIds(orders.data?.items),
    orders.isSuccess || orders.isError,
  );
  const supplierLookups = usePickerSuppliersByIds(missingSupplierIds, missingSupplierIds.length > 0);
  const orderLookups = usePickerPurchaseOrdersByIds(missingOrderIds, missingOrderIds.length > 0);
  const itemById = useMemo(() => {
    const map = new Map<number, { readonly name: string; readonly code: string | null }>();
    for (const lookup of itemLookups) {
      const item = lookup.data;
      if (item === undefined) continue;
      map.set(item.id, item);
    }
    return map;
  }, [itemLookups]);
  const supplierById = useMemo(() => {
    const map = new Map<number, { readonly name: string; readonly code: string | null }>();
    for (const row of suppliers.data?.items ?? []) {
      map.set(row.id, row);
    }
    for (const lookup of supplierLookups) {
      const row = lookup.data;
      if (row === undefined) continue;
      map.set(row.id, row);
    }
    return map;
  }, [supplierLookups, suppliers.data?.items]);
  const orderById = useMemo(() => {
    const map = new Map<number, string>();
    for (const row of orders.data?.items ?? []) {
      map.set(row.id, row.number);
    }
    for (const lookup of orderLookups) {
      const row = lookup.data;
      if (row === undefined) continue;
      map.set(row.id, row.number);
    }
    return map;
  }, [orderLookups, orders.data?.items]);
  const itemName = useCallback(
    (id: number | null | undefined) => {
      if (id === null || id === undefined) return null;
      const item = itemById.get(id);
      if (item === undefined) return null;
      const text = entityLabel(item.name, item.code);
      return text === '' ? null : text;
    },
    [itemById],
  );
  const itemLabel = useCallback((id: number | null | undefined) => itemName(id) ?? MISSING, [itemName]);
  const itemTitle = useCallback(
    (id: number | null | undefined) => {
      if (id === null || id === undefined) return null;
      const name = itemById.get(id)?.name.trim() ?? '';
      return name === '' ? null : name;
    },
    [itemById],
  );
  const itemCode = useCallback(
    (id: number | null | undefined) => {
      if (id === null || id === undefined) return null;
      const code = itemById.get(id)?.code?.trim() ?? '';
      return code === '' ? null : code;
    },
    [itemById],
  );
  const supplierLabel = useCallback(
    (id: number | null | undefined) => {
      if (id === null || id === undefined) return MISSING;
      const supplier = supplierById.get(id);
      if (supplier === undefined) return MISSING;
      return displayLabel(supplier.name, supplier.code);
    },
    [supplierById],
  );
  const purchaseOrderNumber = useCallback(
    (id: number | null | undefined) => {
      if (id === null || id === undefined) return null;
      const number = orderById.get(id)?.trim() ?? '';
      return number === '' ? null : number;
    },
    [orderById],
  );
  const purchaseOrderLabel = useCallback(
    (id: number | null | undefined) => {
      const number = purchaseOrderNumber(id);
      return number === null ? MISSING : displayLabel(number);
    },
    [purchaseOrderNumber],
  );
  const itemLabelsPending =
    itemIds.length > 0 && itemLookups.some((lookup) => lookup.data === undefined && !lookup.isError);
  return {
    itemLabel,
    itemName,
    itemTitle,
    itemCode,
    itemLabelsPending,
    supplierLabel,
    purchaseOrderLabel,
    purchaseOrderNumber,
  };
}
