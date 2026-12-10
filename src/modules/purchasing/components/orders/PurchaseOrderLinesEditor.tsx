import { DecimalField } from '@shahyar/form-fields';
import { formatDecimal } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { FormLineRow, FormLineTable } from '../../../../shared/form';
import { ItemPicker, UnitIdSelect } from '../../../../shared/pickers';
import { emptyPurchaseOrderLine, type PurchaseOrderLineForm } from './purchaseOrderFormSchema';

export function PurchaseOrderLinesEditor({
  lines,
  onChange,
  fieldMessage,
  lineError,
}: {
  readonly lines: readonly PurchaseOrderLineForm[];
  readonly onChange: (lines: PurchaseOrderLineForm[]) => void;
  readonly fieldMessage: (
    index: number,
    name: keyof PurchaseOrderLineForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
  readonly lineError: (index: number) => string | undefined;
}) {
  const { t } = useTranslation();
  const patch = (index: number, name: keyof PurchaseOrderLineForm, value: string) => {
    onChange(lines.map((line, i) => (i === index ? { ...line, [name]: value } : line)));
  };
  return (
    <FormLineTable
      title={t('purchasing.order.lines')}
      addLabel={t('purchasing.order.addLine')}
      onAdd={() => {
        onChange([...lines, emptyPurchaseOrderLine()]);
      }}
    >
      {lines.map((line, index) => (
        <div key={index} className="grid gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0">
          {lineError(index) !== undefined && <Alert variant="destructive">{lineError(index)}</Alert>}
          <FormLineRow>
            <ItemPicker
              id={`po-item-${String(index)}`}
              label={t('purchasing.order.item')}
              required
              value={line.itemId}
              onChange={(v) => {
                patch(index, 'itemId', v);
              }}
              onItemChosen={(chosen) => {
                onChange(
                  lines.map((row, i) =>
                    i === index ? { ...row, itemId: chosen.itemId, unitId: chosen.baseUnitId } : row,
                  ),
                );
              }}
              error={fieldMessage(index, 'itemId', t('purchasing.order.item'), 'select')}
            />
            <DecimalField
              id={`po-qty-${String(index)}`}
              label={t('purchasing.order.qty')}
              kind="quantity"
              required
              value={line.qty}
              onChange={(v) => {
                patch(index, 'qty', v);
              }}
              error={fieldMessage(index, 'qty', t('purchasing.order.qty'))}
            />
            <UnitIdSelect
              id={`po-unit-${String(index)}`}
              label={t('purchasing.order.unit')}
              required
              value={line.unitId}
              onChange={(v) => {
                patch(index, 'unitId', v);
              }}
              error={fieldMessage(index, 'unitId', t('purchasing.order.unit'), 'select')}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="shrink-0"
              aria-label={t('purchasing.order.removeLine')}
              onClick={() => {
                onChange(lines.filter((_, i) => i !== index));
              }}
            >
              {t('list.remove')}
            </Button>
          </FormLineRow>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DecimalField
              id={`po-price-${String(index)}`}
              label={t('purchasing.order.unitPrice')}
              kind="money"
              value={line.unitPrice}
              onChange={(v) => {
                patch(index, 'unitPrice', v);
              }}
              error={fieldMessage(index, 'unitPrice', t('purchasing.order.unitPrice'))}
            />
            {line.receivedQty !== '' && (
              <p className="self-end text-sm">
                {t('purchasing.order.receivedQty')}{' '}
                <span dir="ltr" className="font-mono">
                  {formatDecimal(line.receivedQty)}
                </span>
              </p>
            )}
          </div>
        </div>
      ))}
    </FormLineTable>
  );
}
