import { http } from '@shahyar/api';
import { useQuery } from '@tanstack/react-query';

import { withQuery, type Paged } from '../query';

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
}

export interface PickerPurchaseOrderDetail extends PickerPurchaseOrder {
  readonly lines: readonly PickerPurchaseOrderLine[];
}

const ORDERS_KEY = ['picker', 'orders'] as const;

/** @ui-hook */
export function usePickerPurchaseOrders(search?: string) {
  return useQuery({
    queryKey: [...ORDERS_KEY, 'list', search ?? ''],
    queryFn: ({ signal }) =>
      http<Paged<PickerPurchaseOrder>>(
        withQuery('/v1/purchasing/orders', { page: 1, pageSize: 100, sort: '-id', search }),
        { signal },
      ),
    staleTime: 15_000,
  });
}

/** @ui-hook */
export function usePickerPurchaseOrder(id: number | null) {
  return useQuery({
    queryKey: [...ORDERS_KEY, 'one', id],
    queryFn: ({ signal }) =>
      http<PickerPurchaseOrderDetail>(`/v1/purchasing/orders/${String(id ?? 0)}`, { signal }),
    enabled: id !== null,
    staleTime: 15_000,
  });
}
