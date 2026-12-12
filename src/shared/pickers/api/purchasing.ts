import { http } from '@shahyar/api';
import { useQueries, useQuery } from '@tanstack/react-query';

import { PICKER_KEY, withQuery, type Paged } from '../query';

export interface PickerPurchaseOrder {
  readonly id: number;
  readonly number: string;
  readonly supplierId: number;
  readonly statusCode: string;
  readonly statusName: string | null;
}

export interface PickerPurchaseOrderLine {
  readonly id: number;
  readonly lineNo: number;
  readonly itemId: number;
  readonly qty: string;
  readonly unitId: number;
  readonly receivedQty: string;
  readonly itemName?: string | null;
  readonly itemCode?: string | null;
}

export interface PickerPurchaseOrderDetail extends PickerPurchaseOrder {
  readonly lines: readonly PickerPurchaseOrderLine[];
}

const ORDERS_KEY = [...PICKER_KEY, 'orders'] as const;

function fetchPurchaseOrder(id: number, signal: AbortSignal) {
  return http<PickerPurchaseOrderDetail>(`/v1/purchasing/orders/${String(id)}`, { signal });
}

/** @ui-hook */
export function usePickerPurchaseOrders(search?: string, enabled = true) {
  return useQuery({
    queryKey: [...ORDERS_KEY, 'list', search ?? ''],
    queryFn: ({ signal }) =>
      http<Paged<PickerPurchaseOrder>>(
        withQuery('/v1/purchasing/orders', { page: 1, pageSize: 100, sort: '-id', search }),
        { signal },
      ),
    staleTime: 15_000,
    enabled,
  });
}

/** @ui-hook */
export function usePickerPurchaseOrder(id: number | null) {
  return useQuery({
    queryKey: [...ORDERS_KEY, 'one', id],
    queryFn: ({ signal }) => fetchPurchaseOrder(id ?? 0, signal),
    enabled: id !== null,
    staleTime: 15_000,
  });
}

/** @ui-hook */
export function usePickerPurchaseOrdersByIds(ids: readonly number[], enabled: boolean) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: [...ORDERS_KEY, 'one', id],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchPurchaseOrder(id, signal),
      staleTime: 15_000,
      enabled,
    })),
  });
}
