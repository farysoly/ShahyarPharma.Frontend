import { DecimalField } from '@shahyar/form-fields';
import { formatDecimal } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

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
  readonly fieldMessage: (index: number, name: keyof PurchaseOrderLineForm) => string | undefined;
  readonly lineError: (index: number) => string | undefined;
}) {
  const { t } = useTranslation();
  const patch = (index: number, name: keyof PurchaseOrderLineForm, value: string) => {
    onChange(lines.map((line, i) => (i === index ? { ...line, [name]: value } : line)));
  };
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('purchasing.order.lines')}</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            onChange([...lines, emptyPurchaseOrderLine()]);
          }}
        >
          {t('purchasing.order.addLine')}
        </Button>
      </div>
      {lines.map((line, index) => (
        <div key={index} className="grid gap-2 rounded-md border p-3">
          {lineError(index) !== undefined && <Alert variant="destructive">{lineError(index)}</Alert>}
          <ItemPicker
            id={`po-item-${String(index)}`}
            label={t('purchasing.order.item')}
            required
            value={line.itemId}
            onChange={(v) => {
              patch(index, 'itemId', v);
            }}
            error={fieldMessage(index, 'itemId')}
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
            error={fieldMessage(index, 'qty')}
          />
          <UnitIdSelect
            id={`po-unit-${String(index)}`}
            label={t('purchasing.order.unit')}
            required
            value={line.unitId}
            onChange={(v) => {
              patch(index, 'unitId', v);
            }}
            error={fieldMessage(index, 'unitId')}
          />
          <DecimalField
            id={`po-price-${String(index)}`}
            label={t('purchasing.order.unitPrice')}
            kind="money"
            value={line.unitPrice}
            onChange={(v) => {
              patch(index, 'unitPrice', v);
            }}
            error={fieldMessage(index, 'unitPrice')}
          />
          {line.receivedQty !== '' && (
            <p className="text-sm">
              {t('purchasing.order.receivedQty')}{' '}
              <span dir="ltr" className="font-mono">
                {formatDecimal(line.receivedQty)}
              </span>
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onChange(lines.filter((_, i) => i !== index));
            }}
          >
            {t('purchasing.order.removeLine')}
          </Button>
        </div>
      ))}
    </div>
  );
}
