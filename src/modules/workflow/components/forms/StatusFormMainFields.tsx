import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FormField, IntegerField, SelectField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';

import { colorOptions, meaningOptions, type StatusForm } from './statusFormShared';

export function StatusFormMainFields({
  control,
  codeDisabled,
  fieldMessage,
}: {
  readonly control: Control<StatusForm>;
  readonly codeDisabled: boolean;
  readonly fieldMessage: (name: keyof StatusForm) => string | undefined;
}) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        name="code"
        control={control}
        render={({ field }) => (
          <FormField id="wf-st-code" label={t('workflow.code')} required error={fieldMessage('code')}>
            <Input {...field} disabled={codeDisabled} className="font-mono" dir="ltr" />
          </FormField>
        )}
      />
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <FormField id="wf-st-name" label={t('workflow.name')} required error={fieldMessage('name')}>
            <Input {...field} />
          </FormField>
        )}
      />
      <Controller
        name="color"
        control={control}
        render={({ field }) => (
          <FormField id="wf-st-color" label={t('workflow.color')} required error={fieldMessage('color')}>
            <SelectField
              id="wf-st-color-select"
              label=""
              options={colorOptions}
              value={field.value}
              onChange={field.onChange}
            />
          </FormField>
        )}
      />
      <Controller
        name="sortOrder"
        control={control}
        render={({ field }) => (
          <IntegerField
            id="wf-st-sort"
            label={t('workflow.sortOrder')}
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('sortOrder')}
          />
        )}
      />
      <Controller
        name="systemMeaning"
        control={control}
        render={({ field }) => (
          <FormField
            id="wf-st-meaning"
            label={t('workflow.systemMeaning')}
            error={fieldMessage('systemMeaning')}
          >
            <SelectField
              id="wf-st-meaning-select"
              label=""
              options={meaningOptions}
              value={field.value}
              onChange={field.onChange}
            />
          </FormField>
        )}
      />
    </>
  );
}
