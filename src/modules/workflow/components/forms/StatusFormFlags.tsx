import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { StatusForm } from './statusFormShared';
import { BoolField } from '../BoolField';

export function StatusFormFlags({ control }: { readonly control: Control<StatusForm> }) {
  const { t } = useTranslation();
  const entries = [
    ['isInitial', t('workflow.isInitial')],
    ['isTerminal', t('workflow.isTerminal')],
    ['isConsumable', t('workflow.isConsumable')],
    ['isAllocatable', t('workflow.isAllocatable')],
    ['isSaleable', t('workflow.isSaleable')],
    ['countsInStock', t('workflow.countsInStock')],
    ['isSystemLocked', t('workflow.isSystemLocked')],
  ] as const;

  return (
    <fieldset className="grid gap-2 rounded-md border p-3">
      <legend className="px-1 text-sm font-medium">{t('workflow.flags')}</legend>
      {entries.map(([key, label]) => (
        <Controller
          key={key}
          name={key}
          control={control}
          render={({ field }) => (
            <BoolField id={`wf-st-${key}`} label={label} checked={field.value} onChange={field.onChange} />
          )}
        />
      ))}
    </fieldset>
  );
}
