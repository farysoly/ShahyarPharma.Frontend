import { FormField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Input } from '@shahyar/ui';
import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { LookupMultiSelect } from '../LookupMultiSelect';
import { UnitIdSelect } from '../../../../shared/pickers';
import type { ItemForm } from './itemFormSchema';

export function ItemFormMainFields({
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
        name="name"
        control={control}
        render={({ field }) => (
          <FormField
            id="md-item-name"
            label={t('masterData.name')}
            required
            error={fieldMessage('name', t('masterData.name'))}
          >
            <Input {...field} disabled={off} />
          </FormField>
        )}
      />
      <Controller
        name="itemTypeCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="md-item-type"
            label={t('masterData.item.type')}
            typeCode="itemTypes"
            value={field.value}
            onChange={field.onChange}
            required
            error={fieldMessage('itemTypeCode', t('masterData.item.type'), 'select')}
            disabled={off}
          />
        )}
      />
      <Controller
        name="baseUnitId"
        control={control}
        render={({ field }) => (
          <UnitIdSelect
            id="md-item-unit"
            label={t('masterData.item.baseUnit')}
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('baseUnitId', t('masterData.item.baseUnit'), 'select')}
            disabled={off}
          />
        )}
      />
      <Controller
        name="materialStateCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="md-item-state"
            label={t('masterData.item.materialState')}
            typeCode="materialStates"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('materialStateCode', t('masterData.item.materialState'), 'select')}
            disabled={off}
          />
        )}
      />
      <Controller
        name="storageConditionCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="md-item-storage"
            label={t('masterData.item.storageCondition')}
            typeCode="storageConditions"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('storageConditionCode', t('masterData.item.storageCondition'), 'select')}
            disabled={off}
          />
        )}
      />
      <Controller
        name="flags"
        control={control}
        render={({ field }) => (
          <LookupMultiSelect
            id="md-item-flags"
            label={t('masterData.item.flags')}
            typeCode="itemFlags"
            values={field.value}
            onChange={(codes) => {
              field.onChange([...codes]);
            }}
            disabled={off}
            error={fieldMessage('flags', t('masterData.item.flags'), 'select')}
          />
        )}
      />
    </>
  );
}
