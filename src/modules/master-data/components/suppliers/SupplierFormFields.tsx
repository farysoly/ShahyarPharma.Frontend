import { FormField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Input } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';
import type { UseFormReturn } from 'react-hook-form';

import { CheckboxField } from '../CheckboxField';
import type { SupplierForm } from './supplierFormSchema';

export function SupplierFormFields({
  form,
  fieldMessage,
  codeDisabled,
}: {
  readonly form: UseFormReturn<SupplierForm>;
  readonly fieldMessage: (name: keyof SupplierForm) => string | undefined;
  readonly codeDisabled: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      <FormField id="md-sup-code" label={t('masterData.code')} error={fieldMessage('code')}>
        <Input
          className="font-mono"
          dir="ltr"
          disabled={codeDisabled}
          value={form.watch('code')}
          onChange={(e) => {
            form.setValue('code', e.target.value, { shouldValidate: true });
          }}
        />
      </FormField>
      <FormField id="md-sup-name" label={t('masterData.name')} required error={fieldMessage('name')}>
        <Input
          value={form.watch('name')}
          onChange={(e) => {
            form.setValue('name', e.target.value, { shouldValidate: true });
          }}
        />
      </FormField>
      <FormField
        id="md-sup-contact"
        label={t('masterData.supplier.contactName')}
        error={fieldMessage('contactName')}
      >
        <Input
          value={form.watch('contactName')}
          onChange={(e) => {
            form.setValue('contactName', e.target.value, { shouldValidate: true });
          }}
        />
      </FormField>
      <FormField id="md-sup-phone" label={t('masterData.supplier.phone')} error={fieldMessage('phone')}>
        <Input
          className="font-mono"
          dir="ltr"
          value={form.watch('phone')}
          onChange={(e) => {
            form.setValue('phone', e.target.value, { shouldValidate: true });
          }}
        />
      </FormField>
      <FormField id="md-sup-email" label={t('masterData.supplier.email')} error={fieldMessage('email')}>
        <Input
          className="font-mono"
          dir="ltr"
          value={form.watch('email')}
          onChange={(e) => {
            form.setValue('email', e.target.value, { shouldValidate: true });
          }}
        />
      </FormField>
      <LookupSelect
        id="md-sup-source"
        label={t('masterData.dataSource')}
        typeCode="dataSources"
        value={form.watch('dataSourceCode')}
        onChange={(v) => {
          form.setValue('dataSourceCode', v, { shouldValidate: true });
        }}
        error={fieldMessage('dataSourceCode')}
      />
      <CheckboxField
        id="md-sup-placeholder"
        label={t('masterData.placeholder')}
        checked={form.watch('isPlaceholder')}
        onChange={(v) => {
          form.setValue('isPlaceholder', v);
        }}
      />
    </>
  );
}
