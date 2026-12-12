import { DecimalField, FormField, IntegerField, JalaliDateField } from '@shahyar/form-fields';
import { Button, Input } from '@shahyar/ui';
import { Controller, useFormContext, useWatch, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FormLineRow, setValueValidateOpts } from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { PurchaseOrderLinePicker, UnitIdSelect } from '../../../../shared/pickers';
import { qtyCompare } from '../../../../shared/qty';
import type { GoodsReceiptForm } from './goodsReceiptFormSchema';
import { InspectionFields } from './InspectionFields';

export function GoodsReceiptLineFields({
  control,
  index,
  fieldMessage,
  onRemove,
  canRemove,
}: {
  readonly control: Control<GoodsReceiptForm>;
  readonly index: number;
  readonly fieldMessage: (name: string, label: string, kind?: 'enter' | 'select') => string | undefined;
  readonly onRemove: () => void;
  readonly canRemove: boolean;
}) {
  const { t } = useTranslation();
  const prefix = `lines.${toIdValue(index)}` as `lines.${number}`;
  const { setValue, formState } = useFormContext<GoodsReceiptForm>();
  const purchaseOrderId = useWatch({ control, name: 'purchaseOrderId' });
  const qtyReceived = useWatch({ control, name: `${prefix}.qtyReceived` });
  return (
    <div className="grid min-w-0 gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0">
      <FormLineRow>
        <Controller
          name={`${prefix}.poLineId`}
          control={control}
          render={({ field }) => (
            <PurchaseOrderLinePicker
              id={`grn-po-line-${toIdValue(index)}`}
              label={t('receiving.grn.poLine')}
              required
              value={field.value}
              purchaseOrderId={purchaseOrderId}
              onChange={field.onChange}
              onLineChosen={(line) => {
                setValue(
                  `${prefix}.unitId`,
                  line.unitId,
                  setValueValidateOpts(formState, `${prefix}.unitId`),
                );
                const qtyName = `${prefix}.qtyReceived` as const;
                if (qtyReceived.trim() === '' && qtyCompare(line.remainingQty, '0') === 1) {
                  setValue(qtyName, line.remainingQty, setValueValidateOpts(formState, qtyName));
                }
              }}
              error={fieldMessage(`${prefix}.poLineId`, t('receiving.grn.poLine'), 'select')}
            />
          )}
        />
        <Controller
          name={`${prefix}.qtyReceived`}
          control={control}
          render={({ field }) => (
            <DecimalField
              id={`grn-qty-${toIdValue(index)}`}
              label={t('receiving.grn.qtyReceived')}
              kind="quantity"
              required
              value={field.value}
              onChange={field.onChange}
              error={fieldMessage(`${prefix}.qtyReceived`, t('receiving.grn.qtyReceived'))}
            />
          )}
        />
        <Controller
          name={`${prefix}.unitId`}
          control={control}
          render={({ field }) => (
            <UnitIdSelect
              id={`grn-unit-${toIdValue(index)}`}
              label={t('receiving.grn.unit')}
              required
              value={field.value}
              onChange={field.onChange}
              error={fieldMessage(`${prefix}.unitId`, t('receiving.grn.unit'), 'select')}
            />
          )}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0"
          disabled={!canRemove}
          aria-label={t('receiving.grn.removeLine')}
          onClick={onRemove}
        >
          {t('list.remove')}
        </Button>
      </FormLineRow>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Controller
          name={`${prefix}.supplierLotNo`}
          control={control}
          render={({ field }) => (
            <FormField id={`grn-sup-lot-${toIdValue(index)}`} label={t('receiving.grn.supplierLotNo')}>
              <Input {...field} dir="ltr" className="font-mono" />
            </FormField>
          )}
        />
        <Controller
          name={`${prefix}.manufacturerName`}
          control={control}
          render={({ field }) => (
            <FormField id={`grn-mfr-${toIdValue(index)}`} label={t('receiving.grn.manufacturer')}>
              <Input {...field} />
            </FormField>
          )}
        />
        <Controller
          name={`${prefix}.mfgDate`}
          control={control}
          render={({ field }) => (
            <JalaliDateField
              id={`grn-mfg-${toIdValue(index)}`}
              label={t('receiving.grn.mfgDate')}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          name={`${prefix}.expiryDate`}
          control={control}
          render={({ field }) => (
            <JalaliDateField
              id={`grn-exp-${toIdValue(index)}`}
              label={t('receiving.grn.expiryDate')}
              required
              value={field.value}
              onChange={field.onChange}
              error={fieldMessage(`${prefix}.expiryDate`, t('receiving.grn.expiryDate'), 'select')}
            />
          )}
        />
        <Controller
          name={`${prefix}.containerCount`}
          control={control}
          render={({ field }) => (
            <IntegerField
              id={`grn-cnt-${toIdValue(index)}`}
              label={t('receiving.grn.containerCount')}
              required
              value={field.value}
              onChange={field.onChange}
              error={fieldMessage(`${prefix}.containerCount`, t('receiving.grn.containerCount'))}
            />
          )}
        />
        <Controller
          name={`${prefix}.qtyPerContainer`}
          control={control}
          render={({ field }) => (
            <DecimalField
              id={`grn-qpc-${toIdValue(index)}`}
              label={t('receiving.grn.qtyPerContainer')}
              kind="quantity"
              value={field.value}
              onChange={field.onChange}
              error={fieldMessage(`${prefix}.qtyPerContainer`, t('receiving.grn.qtyPerContainer'))}
            />
          )}
        />
        <Controller
          name={`${prefix}.damageNote`}
          control={control}
          render={({ field }) => (
            <FormField id={`grn-dmg-${toIdValue(index)}`} label={t('receiving.grn.damageNote')}>
              <Input {...field} />
            </FormField>
          )}
        />
      </div>
      <InspectionFields control={control} index={index} />
    </div>
  );
}
