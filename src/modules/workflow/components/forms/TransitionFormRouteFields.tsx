import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FormField, SelectField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';

import type { TransitionForm } from './transitionFormShared';

export function TransitionFormRouteFields({
  control,
  statusOptions,
  fieldMessage,
}: {
  readonly control: Control<TransitionForm>;
  readonly statusOptions: readonly { value: string; label: string }[];
  readonly fieldMessage: (name: keyof TransitionForm) => string | undefined;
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
            error={fieldMessage('fromStatusId')}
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
            error={fieldMessage('toStatusId')}
            options={statusOptions}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name="code"
        control={control}
        render={({ field }) => (
          <FormField id="wf-tr-code" label={t('workflow.code')} required error={fieldMessage('code')}>
            <Input {...field} className="font-mono" dir="ltr" />
          </FormField>
        )}
      />
    </>
  );
}
