import { FormField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';
import type { UseFormReturn } from 'react-hook-form';

import { setValueValidateOpts } from '../../../../shared/form';
import type { SupplierForm } from './supplierFormSchema';

export function SupplierFormFields({
  form,
  fieldMessage,
}: {
  readonly form: UseFormReturn<SupplierForm>;
  readonly fieldMessage: (
    name: keyof SupplierForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
}) {
  const { t } = useTranslation();
  return (
    <>
      <FormField
        id="md-sup-name"
        label={t('masterData.name')}
        required
        error={fieldMessage('name', t('masterData.name'))}
      >
        <Input
          value={form.watch('name')}
          onChange={(e) => {
            form.setValue('name', e.target.value, setValueValidateOpts(form.formState, 'name'));
          }}
        />
      </FormField>
      <FormField
        id="md-sup-contact"
        label={t('masterData.supplier.contactName')}
        error={fieldMessage('contactName', t('masterData.supplier.contactName'))}
      >
        <Input
          value={form.watch('contactName')}
          onChange={(e) => {
            form.setValue('contactName', e.target.value, setValueValidateOpts(form.formState, 'contactName'));
          }}
        />
      </FormField>
      <FormField
        id="md-sup-phone"
        label={t('masterData.supplier.phone')}
        error={fieldMessage('phone', t('masterData.supplier.phone'))}
      >
        <Input
          className="font-mono"
          dir="ltr"
          value={form.watch('phone')}
          onChange={(e) => {
            form.setValue('phone', e.target.value, setValueValidateOpts(form.formState, 'phone'));
          }}
        />
      </FormField>
      <FormField
        id="md-sup-email"
        label={t('masterData.supplier.email')}
        error={fieldMessage('email', t('masterData.supplier.email'))}
      >
        <Input
          className="font-mono"
          dir="ltr"
          value={form.watch('email')}
          onChange={(e) => {
            form.setValue('email', e.target.value, setValueValidateOpts(form.formState, 'email'));
          }}
        />
      </FormField>
    </>
  );
}
