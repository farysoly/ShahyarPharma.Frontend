import { DecimalField, IntegerField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { CheckboxField } from '../CheckboxField';
import type { ItemForm } from './itemFormSchema';

export function ItemFormNumberFields({
  control,
  fieldMessage,
  disabled,
}: {
  readonly control: Control<ItemForm>;
  readonly fieldMessage: (name: keyof ItemForm) => string | undefined;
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
            error={fieldMessage('shelfLifeMonths')}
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
            error={fieldMessage('retestMonths')}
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
            error={fieldMessage('leadTimeDays')}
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
            error={fieldMessage('safetyStock')}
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
            error={fieldMessage('moq')}
            disabled={off}
          />
        )}
      />
      <Controller
        name="dataSourceCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="md-item-source"
            label={t('masterData.dataSource')}
            typeCode="dataSources"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('dataSourceCode')}
            disabled={off}
          />
        )}
      />
      <Controller
        name="isPlaceholder"
        control={control}
        render={({ field }) => (
          <CheckboxField
            id="md-item-placeholder"
            label={t('masterData.placeholder')}
            checked={field.value}
            onChange={field.onChange}
            disabled={off}
          />
        )}
      />
    </>
  );
}
