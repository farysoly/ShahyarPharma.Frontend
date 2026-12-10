import { formatDecimal, formatInteger, parseIntegerText } from '@shahyar/lib';
import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../ids';
import { entityLabel, useCodeLabel } from '../labels';
import { qtySubtract } from '../qty';
import { usePickerPurchaseOrder, usePickerPurchaseOrders } from './api/purchasing';
import { queryIsLoading } from './query';
import { SearchSelect } from './SearchSelect';
import { useEntityLabels } from './useEntityLabels';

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
  const { t } = useTranslation();
  const { label: codeLabel } = useCodeLabel();
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const orders = usePickerPurchaseOrders(searchTerm === '' ? undefined : searchTerm);
  const options = useMemo(
    () =>
      (orders.data?.items ?? []).map((row) => ({
        value: toIdValue(row.id),
        label: `${row.number} — ${codeLabel('status', row.statusCode)}`,
      })),
    [codeLabel, orders.data?.items],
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
      isLoading={queryIsLoading(orders)}
      emptyPlaceholder={t('picker.noApprovedPurchaseOrder')}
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
  readonly onLineChosen?: (line: { unitId: string; itemId: string; remainingQty: string }) => void;
}) {
  const { t } = useTranslation();
  const orderId = parseIntegerText(purchaseOrderId);
  const order = usePickerPurchaseOrder(orderId);
  const orderLines = order.data?.lines;
  const lines = useMemo(() => orderLines ?? [], [orderLines]);
  const { itemName } = useEntityLabels({ itemIds: lines.map((line) => line.itemId) });
  const options = useMemo(
    () =>
      lines.map((line) => {
        const fromView = entityLabel(line.itemName, line.itemCode);
        const fromLookup = itemName(line.itemId);
        const code = line.itemCode?.trim() ?? '';
        const named = fromView !== '' ? fromView : (fromLookup ?? (code === '' ? '—' : code));
        return {
          value: toIdValue(line.id),
          label: `${t('picker.line')} ${formatInteger(line.lineNo)} — ${named} (${formatDecimal(line.qty)})`,
        };
      }),
    [itemName, lines, t],
  );
  return (
    <SearchSelect
      id={id}
      label={label}
      value={value}
      onChange={(next) => {
        onChange(next);
        const line = lines.find((row) => toIdValue(row.id) === next);
        if (line !== undefined && onLineChosen !== undefined) {
          onLineChosen({
            unitId: toIdValue(line.unitId),
            itemId: toIdValue(line.itemId),
            remainingQty: qtySubtract(line.qty, line.receivedQty),
          });
        }
      }}
      options={options}
      required={required}
      error={error}
      disabled={disabled || orderId === null}
      isLoading={queryIsLoading(order)}
      waitPlaceholder={orderId === null ? t('picker.waitPurchaseOrder') : undefined}
      searchable={false}
    />
  );
}
