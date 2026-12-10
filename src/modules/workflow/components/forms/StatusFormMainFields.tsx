import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FormField, IntegerField, SelectField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';

import { colorOptions, meaningOptions, type StatusForm } from './statusFormShared';

export function StatusFormMainFields({
  control,
  fieldMessage,
}: {
  readonly control: Control<StatusForm>;
  readonly fieldMessage: (
    name: keyof StatusForm,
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
            id="wf-st-name"
            label={t('workflow.name')}
            required
            error={fieldMessage('name', t('workflow.name'))}
          >
            <Input {...field} />
          </FormField>
        )}
      />
      <Controller
        name="color"
        control={control}
        render={({ field }) => (
          <FormField
            id="wf-st-color"
            label={t('workflow.color')}
            required
            error={fieldMessage('color', t('workflow.color'), 'select')}
          >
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
            error={fieldMessage('sortOrder', t('workflow.sortOrder'))}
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
            error={fieldMessage('systemMeaning', t('workflow.systemMeaning'), 'select')}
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
