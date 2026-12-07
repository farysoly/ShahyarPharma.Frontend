import { DecimalField, JalaliDateField } from '@shahyar/form-fields';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { ItemPicker, SupplierPicker, UnitIdSelect } from '../../../../shared/pickers';
import { emptyRequisitionLine, type RequisitionLineForm } from './requisitionFormSchema';

export function RequisitionLinesEditor({
  lines,
  onChange,
  fieldMessage,
}: {
  readonly lines: readonly RequisitionLineForm[];
  readonly onChange: (lines: RequisitionLineForm[]) => void;
  readonly fieldMessage: (index: number, name: keyof RequisitionLineForm) => string | undefined;
}) {
  const { t } = useTranslation();
  const patch = (index: number, name: keyof RequisitionLineForm, value: string) => {
    onChange(lines.map((line, i) => (i === index ? { ...line, [name]: value } : line)));
  };
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('purchasing.requisition.lines')}</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            onChange([...lines, emptyRequisitionLine()]);
          }}
        >
          {t('purchasing.requisition.addLine')}
        </Button>
      </div>
      {lines.map((line, index) => (
        <div key={index} className="grid gap-2 rounded-md border p-3">
          <ItemPicker
            id={`pr-item-${String(index)}`}
            label={t('purchasing.requisition.item')}
            required
            value={line.itemId}
            onChange={(v) => {
              patch(index, 'itemId', v);
            }}
            error={fieldMessage(index, 'itemId')}
          />
          <DecimalField
            id={`pr-qty-${String(index)}`}
            label={t('purchasing.requisition.qty')}
            kind="quantity"
            required
            value={line.qty}
            onChange={(v) => {
              patch(index, 'qty', v);
            }}
            error={fieldMessage(index, 'qty')}
          />
          <UnitIdSelect
            id={`pr-unit-${String(index)}`}
            label={t('purchasing.requisition.unit')}
            required
            value={line.unitId}
            onChange={(v) => {
              patch(index, 'unitId', v);
            }}
            error={fieldMessage(index, 'unitId')}
          />
          <JalaliDateField
            id={`pr-need-${String(index)}`}
            label={t('purchasing.requisition.needByDate')}
            required
            value={line.needByDate}
            onChange={(v) => {
              patch(index, 'needByDate', v);
            }}
            error={fieldMessage(index, 'needByDate')}
          />
          <SupplierPicker
            id={`pr-supplier-${String(index)}`}
            label={t('purchasing.requisition.suggestedSupplier')}
            value={line.suggestedSupplierId}
            onChange={(v) => {
              patch(index, 'suggestedSupplierId', v);
            }}
            error={fieldMessage(index, 'suggestedSupplierId')}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onChange(lines.filter((_, i) => i !== index));
            }}
          >
            {t('purchasing.requisition.removeLine')}
          </Button>
        </div>
      ))}
    </div>
  );
}
