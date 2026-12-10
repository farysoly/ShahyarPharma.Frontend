import { FormField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Input } from '@shahyar/ui';
import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { LocationForm } from './locationFormSchema';

export function LocationFormFields({
  control,
  fieldMessage,
}: {
  readonly control: Control<LocationForm>;
  readonly fieldMessage: (
    name: keyof LocationForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <FormField
            id="loc-name"
            label={t('inventory.locations.name')}
            required
            error={fieldMessage('name', t('inventory.locations.name'))}
          >
            <Input {...field} />
          </FormField>
        )}
      />
      <Controller
        name="zoneCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="loc-zone"
            label={t('inventory.locations.zone')}
            typeCode="zones"
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('zoneCode', t('inventory.locations.zone'), 'select')}
          />
        )}
      />
      <Controller
        name="storageConditionCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="loc-storage"
            label={t('inventory.locations.storageCondition')}
            typeCode="storageConditions"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('storageConditionCode', t('inventory.locations.storageCondition'), 'select')}
          />
        )}
      />
    </>
  );
}
