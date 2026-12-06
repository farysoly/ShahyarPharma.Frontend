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
  codeDisabled,
  fieldMessage,
  disabled,
}: {
  readonly control: Control<ItemForm>;
  readonly codeDisabled: boolean;
  readonly fieldMessage: (name: keyof ItemForm) => string | undefined;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const off = disabled ?? false;
  return (
    <>
      <Controller
        name="code"
        control={control}
        render={({ field }) => (
          <FormField id="md-item-code" label={t('masterData.code')} required error={fieldMessage('code')}>
            <Input {...field} disabled={codeDisabled || off} className="font-mono" dir="ltr" />
          </FormField>
        )}
      />
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <FormField id="md-item-name" label={t('masterData.name')} required error={fieldMessage('name')}>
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
            error={fieldMessage('itemTypeCode')}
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
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('baseUnitId')}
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
            error={fieldMessage('materialStateCode')}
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
            error={fieldMessage('storageConditionCode')}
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
            error={fieldMessage('flags')}
          />
        )}
      />
    </>
  );
}
