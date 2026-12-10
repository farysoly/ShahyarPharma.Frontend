import { FormField, JalaliDateField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';
import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { PurchaseOrderPicker } from '../../../../shared/pickers';
import { GoodsReceiptLinesEditor } from './GoodsReceiptLinesEditor';
import type { GoodsReceiptForm } from './goodsReceiptFormSchema';

export function GoodsReceiptFormFields({
  control,
  fieldMessage,
  purchaseOrderDisabled,
}: {
  readonly control: Control<GoodsReceiptForm>;
  readonly fieldMessage: (name: string, label: string, kind?: 'enter' | 'select') => string | undefined;
  readonly purchaseOrderDisabled: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Controller
        name="purchaseOrderId"
        control={control}
        render={({ field }) => (
          <PurchaseOrderPicker
            id="grn-po"
            label={t('receiving.grns.purchaseOrder')}
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('purchaseOrderId', t('receiving.grns.purchaseOrder'), 'select')}
            disabled={purchaseOrderDisabled}
          />
        )}
      />
      <Controller
        name="receivedAt"
        control={control}
        render={({ field }) => (
          <JalaliDateField
            id="grn-received"
            label={t('receiving.grns.receivedAt')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('receivedAt', t('receiving.grns.receivedAt'), 'select')}
          />
        )}
      />
      <Controller
        name="deliveryDocRef"
        control={control}
        render={({ field }) => (
          <FormField id="grn-doc" label={t('receiving.grn.deliveryDocRef')}>
            <Input {...field} dir="ltr" className="font-mono" />
          </FormField>
        )}
      />
      <GoodsReceiptLinesEditor control={control} fieldMessage={fieldMessage} />
    </>
  );
}
