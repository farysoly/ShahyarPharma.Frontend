import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { SelectField } from '@shahyar/form-fields';

import type { TransitionForm } from './transitionFormShared';

export function TransitionFormRouteFields({
  control,
  statusOptions,
  fieldMessage,
}: {
  readonly control: Control<TransitionForm>;
  readonly statusOptions: readonly { value: string; label: string }[];
  readonly fieldMessage: (
    name: keyof TransitionForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Controller
        name="fromStatusId"
        control={control}
        render={({ field }) => (
          <SelectField
            id="wf-tr-from"
            label={t('workflow.fromStatus')}
            required
            error={fieldMessage('fromStatusId', t('workflow.fromStatus'), 'select')}
            options={statusOptions}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name="toStatusId"
        control={control}
        render={({ field }) => (
          <SelectField
            id="wf-tr-to"
            label={t('workflow.toStatus')}
            required
            error={fieldMessage('toStatusId', t('workflow.toStatus'), 'select')}
            options={statusOptions}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </>
  );
}
