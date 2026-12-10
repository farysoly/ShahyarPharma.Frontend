import { DecimalField, IntegerField } from '@shahyar/form-fields';
import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { ItemForm } from './itemFormSchema';

export function ItemFormNumberFields({
  control,
  fieldMessage,
  disabled,
}: {
  readonly control: Control<ItemForm>;
  readonly fieldMessage: (
    name: keyof ItemForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const off = disabled ?? false;
  return (
    <>
      <Controller
        name="shelfLifeMonths"
        control={control}
        render={({ field }) => (
          <IntegerField
            id="md-item-shelf"
            label={t('masterData.item.shelfLifeMonths')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('shelfLifeMonths', t('masterData.item.shelfLifeMonths'))}
            disabled={off}
          />
        )}
      />
      <Controller
        name="retestMonths"
        control={control}
        render={({ field }) => (
          <IntegerField
            id="md-item-retest"
            label={t('masterData.item.retestMonths')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('retestMonths', t('masterData.item.retestMonths'))}
            disabled={off}
          />
        )}
      />
      <Controller
        name="leadTimeDays"
        control={control}
        render={({ field }) => (
          <IntegerField
            id="md-item-lead"
            label={t('masterData.item.leadTimeDays')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('leadTimeDays', t('masterData.item.leadTimeDays'))}
            disabled={off}
          />
        )}
      />
      <Controller
        name="safetyStock"
        control={control}
        render={({ field }) => (
          <DecimalField
            id="md-item-safety"
            label={t('masterData.item.safetyStock')}
            kind="quantity"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('safetyStock', t('masterData.item.safetyStock'))}
            disabled={off}
          />
        )}
      />
      <Controller
        name="moq"
        control={control}
        render={({ field }) => (
          <DecimalField
            id="md-item-moq"
            label={t('masterData.item.moq')}
            kind="quantity"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('moq', t('masterData.item.moq'))}
            disabled={off}
          />
        )}
      />
    </>
  );
}
