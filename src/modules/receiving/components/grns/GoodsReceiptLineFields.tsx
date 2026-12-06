import { formatInteger, toLatinDigits } from '@shahyar/lib';
import { DecimalField, FormField, IntegerField, JalaliDateField } from '@shahyar/form-fields';
import { Button, Input } from '@shahyar/ui';
import { Controller, useFormContext, useWatch, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { PurchaseOrderLinePicker, UnitIdSelect } from '../../../../shared/pickers';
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
  readonly fieldMessage: (name: string) => string | undefined;
  readonly onRemove: () => void;
  readonly canRemove: boolean;
}) {
  const { t } = useTranslation();
  const prefix = `lines.${toLatinDigits(formatInteger(index))}` as `lines.${number}`;
  const { setValue } = useFormContext<GoodsReceiptForm>();
  const purchaseOrderId = useWatch({ control, name: 'purchaseOrderId' });
  return (
    <div className="grid gap-2 rounded-md border border-border p-3">
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" disabled={!canRemove} onClick={onRemove}>
          {t('receiving.grn.removeLine')}
        </Button>
      </div>
      <Controller
        name={`${prefix}.poLineId`}
        control={control}
        render={({ field }) => (
          <PurchaseOrderLinePicker
            id={`grn-po-line-${formatInteger(index)}`}
            label={t('receiving.grn.poLine')}
            required
            value={field.value}
            purchaseOrderId={purchaseOrderId}
            onChange={field.onChange}
            onLineChosen={(line) => {
              setValue(`${prefix}.unitId`, line.unitId, { shouldValidate: true });
            }}
            error={fieldMessage(`${prefix}.poLineId`)}
          />
        )}
      />
      <Controller
        name={`${prefix}.supplierLotNo`}
        control={control}
        render={({ field }) => (
          <FormField id={`grn-sup-lot-${formatInteger(index)}`} label={t('receiving.grn.supplierLotNo')}>
            <Input {...field} dir="ltr" className="font-mono" />
          </FormField>
        )}
      />
      <Controller
        name={`${prefix}.manufacturerName`}
        control={control}
        render={({ field }) => (
          <FormField id={`grn-mfr-${formatInteger(index)}`} label={t('receiving.grn.manufacturer')}>
            <Input {...field} />
          </FormField>
        )}
      />
      <Controller
        name={`${prefix}.mfgDate`}
        control={control}
        render={({ field }) => (
          <JalaliDateField
            id={`grn-mfg-${formatInteger(index)}`}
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
            id={`grn-exp-${formatInteger(index)}`}
            label={t('receiving.grn.expiryDate')}
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.expiryDate`)}
          />
        )}
      />
      <Controller
        name={`${prefix}.containerCount`}
        control={control}
        render={({ field }) => (
          <IntegerField
            id={`grn-cnt-${formatInteger(index)}`}
            label={t('receiving.grn.containerCount')}
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.containerCount`)}
          />
        )}
      />
      <Controller
        name={`${prefix}.qtyReceived`}
        control={control}
        render={({ field }) => (
          <DecimalField
            id={`grn-qty-${formatInteger(index)}`}
            label={t('receiving.grn.qtyReceived')}
            kind="quantity"
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.qtyReceived`)}
          />
        )}
      />
      <Controller
        name={`${prefix}.unitId`}
        control={control}
        render={({ field }) => (
          <UnitIdSelect
            id={`grn-unit-${formatInteger(index)}`}
            label={t('receiving.grn.unit')}
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.unitId`)}
          />
        )}
      />
      <Controller
        name={`${prefix}.qtyPerContainer`}
        control={control}
        render={({ field }) => (
          <DecimalField
            id={`grn-qpc-${formatInteger(index)}`}
            label={t('receiving.grn.qtyPerContainer')}
            kind="quantity"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.qtyPerContainer`)}
          />
        )}
      />
      <Controller
        name={`${prefix}.damageNote`}
        control={control}
        render={({ field }) => (
          <FormField id={`grn-dmg-${formatInteger(index)}`} label={t('receiving.grn.damageNote')}>
            <Input {...field} />
          </FormField>
        )}
      />
      <InspectionFields control={control} index={index} />
    </div>
  );
}
