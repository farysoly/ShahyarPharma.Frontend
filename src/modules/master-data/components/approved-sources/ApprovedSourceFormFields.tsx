import { formatInteger } from '@shahyar/lib';
import { FormField, JalaliDateField, SelectField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Input } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';
import type { UseFormReturn } from 'react-hook-form';

import { useSuppliers } from '../../api';
import { CheckboxField } from '../CheckboxField';
import { ItemPicker, MANUFACTURED_ITEM_TYPE_CODES } from '../../../../shared/pickers';
import type { ApprovedSourceForm } from './approvedSourceFormSchema';

export function ApprovedSourceFormFields({
  form,
  fieldMessage,
  idsDisabled,
}: {
  readonly form: UseFormReturn<ApprovedSourceForm>;
  readonly fieldMessage: (name: keyof ApprovedSourceForm) => string | undefined;
  readonly idsDisabled: boolean;
}) {
  const { t } = useTranslation();
  const suppliers = useSuppliers({ page: 1, pageSize: 100, sort: 'code' });
  const supplierOptions = (suppliers.data?.items ?? []).map((s) => ({
    value: formatInteger(s.id),
    label: s.code === null || s.code === '' ? s.name : `${s.code} — ${s.name}`,
  }));
  return (
    <>
      <SelectField
        id="md-asl-supplier"
        label={t('masterData.asl.supplier')}
        required
        disabled={idsDisabled}
        options={supplierOptions}
        value={form.watch('supplierId')}
        onChange={(v) => {
          form.setValue('supplierId', v, { shouldValidate: true });
        }}
        error={fieldMessage('supplierId')}
      />
      <ItemPicker
        id="md-asl-item"
        label={t('masterData.asl.item')}
        required
        disabled={idsDisabled}
        excludeItemTypeCodes={MANUFACTURED_ITEM_TYPE_CODES}
        value={form.watch('itemId')}
        onChange={(v) => {
          form.setValue('itemId', v, { shouldValidate: true });
        }}
        error={fieldMessage('itemId')}
      />
      <FormField
        id="md-asl-mfr"
        label={t('masterData.asl.manufacturer')}
        error={fieldMessage('manufacturerName')}
      >
        <Input
          value={form.watch('manufacturerName')}
          onChange={(e) => {
            form.setValue('manufacturerName', e.target.value, { shouldValidate: true });
          }}
        />
      </FormField>
      <JalaliDateField
        id="md-asl-until"
        label={t('masterData.asl.validUntil')}
        value={form.watch('validUntil')}
        onChange={(v) => {
          form.setValue('validUntil', v, { shouldValidate: true });
        }}
        error={fieldMessage('validUntil')}
      />
      <LookupSelect
        id="md-asl-source"
        label={t('masterData.dataSource')}
        typeCode="dataSources"
        value={form.watch('dataSourceCode')}
        onChange={(v) => {
          form.setValue('dataSourceCode', v, { shouldValidate: true });
        }}
        error={fieldMessage('dataSourceCode')}
      />
      <CheckboxField
        id="md-asl-placeholder"
        label={t('masterData.placeholder')}
        checked={form.watch('isPlaceholder')}
        onChange={(v) => {
          form.setValue('isPlaceholder', v);
        }}
      />
    </>
  );
}
