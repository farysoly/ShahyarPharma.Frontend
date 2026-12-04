import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FormField, ReasonField, SelectField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';

import { BoolField } from '../BoolField';
import type { TransitionForm } from './transitionFormShared';

interface Props {
  readonly control: Control<TransitionForm>;
  readonly fieldMessage: (name: keyof TransitionForm) => string | undefined;
  readonly permissionOptions: readonly { value: string; label: string }[];
  readonly meaningOptions: readonly { value: string; label: string }[];
  readonly permissionsPending: boolean;
  readonly meaningsPending: boolean;
  readonly requiresReason: boolean;
  readonly isAutomatic: boolean;
  readonly changeReason: string;
  readonly onRequiresReason: (v: boolean) => void;
  readonly onAutomatic: (v: boolean) => void;
  readonly onChangeReason: (v: string) => void;
}

/** Shared transition definition fields (name, permission, signature meaning, flags, reason). */
export function TransitionFormDefinitionFields({
  control,
  fieldMessage,
  permissionOptions,
  meaningOptions,
  permissionsPending,
  meaningsPending,
  requiresReason,
  isAutomatic,
  changeReason,
  onRequiresReason,
  onAutomatic,
  onChangeReason,
}: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        name="name"
        control={control}
        render={({ field }) => (
          <FormField id="wf-tr-name" label={t('workflow.name')} required error={fieldMessage('name')}>
            <Input {...field} />
          </FormField>
        )}
      />
      <Controller
        name="permissionCode"
        control={control}
        render={({ field }) => (
          <SelectField
            id="wf-tr-perm"
            label={t('workflow.permission')}
            required
            error={fieldMessage('permissionCode')}
            options={permissionOptions}
            value={field.value}
            onChange={field.onChange}
            disabled={permissionsPending}
          />
        )}
      />
      <Controller
        name="signatureMeaningCode"
        control={control}
        render={({ field }) => (
          <SelectField
            id="wf-tr-meaning"
            label={t('workflow.signatureMeaning')}
            error={fieldMessage('signatureMeaningCode')}
            options={meaningOptions}
            value={field.value}
            onChange={field.onChange}
            disabled={meaningsPending}
          />
        )}
      />
      <BoolField
        id="wf-tr-req-reason"
        label={t('workflow.requiresReason')}
        checked={requiresReason}
        onChange={onRequiresReason}
      />
      <BoolField
        id="wf-tr-auto"
        label={t('workflow.isAutomatic')}
        checked={isAutomatic}
        onChange={onAutomatic}
      />
      <ReasonField
        id="wf-tr-reason"
        value={changeReason}
        onChange={onChangeReason}
        error={fieldMessage('changeReason')}
      />
    </>
  );
}
