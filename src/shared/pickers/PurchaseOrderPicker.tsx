import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';

import { usePickerPurchaseOrder, usePickerPurchaseOrders } from './api/purchasing';
import { SearchSelect } from './SearchSelect';

export function PurchaseOrderPicker({
  id,
  label,
  value,
  onChange,
  required,
  error,
  disabled,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (id: string) => void;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const orders = usePickerPurchaseOrders(searchTerm === '' ? undefined : searchTerm);
  const options = useMemo(
    () =>
      (orders.data?.items ?? []).map((row) => ({
        value: formatInteger(row.id),
        label: `${row.number}${row.statusName === null || row.statusName === '' ? '' : ` — ${row.statusName}`}`,
      })),
    [orders.data?.items],
  );
  return (
    <SearchSelect
      id={id}
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      search={search}
      onSearchChange={setSearch}
      required={required}
      error={error}
      disabled={disabled}
      isPending={orders.isPending}
      truncated={(orders.data?.total ?? 0) > 100}
    />
  );
}

export function PurchaseOrderLinePicker({
  id,
  label,
  value,
  onChange,
  purchaseOrderId,
  required = false,
  error,
  disabled = false,
  onLineChosen,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (id: string) => void;
  readonly purchaseOrderId: string;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
  readonly onLineChosen?: (line: { unitId: string; itemId: string }) => void;
}) {
  const orderId = parseIntegerText(purchaseOrderId);
  const order = usePickerPurchaseOrder(orderId);
  const options = useMemo(
    () =>
      (order.data?.lines ?? []).map((line) => ({
        value: formatInteger(line.id),
        label: `${formatInteger(line.lineNo)} — ${formatInteger(line.itemId)} (${line.qty})`,
      })),
    [order.data?.lines],
  );
  return (
    <SearchSelect
      id={id}
      label={label}
      value={value}
      onChange={(next) => {
        onChange(next);
        const line = (order.data?.lines ?? []).find((row) => formatInteger(row.id) === next);
        if (line !== undefined && onLineChosen !== undefined) {
          onLineChosen({ unitId: formatInteger(line.unitId), itemId: formatInteger(line.itemId) });
        }
      }}
      options={options}
      required={required}
      error={error}
      disabled={disabled || orderId === null}
      isPending={order.isPending}
      searchable={false}
    />
  );
}
