import { FormField, JalaliDateField, SelectField } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';
import type { UseFormReturn } from 'react-hook-form';

import { setValueValidateOpts } from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { entityLabel } from '../../../../shared/labels';
import { ItemPicker, MANUFACTURED_ITEM_TYPE_CODES } from '../../../../shared/pickers';
import { useSuppliers } from '../../api';
import type { ApprovedSourceForm } from './approvedSourceFormSchema';

export function ApprovedSourceFormFields({
  form,
  fieldMessage,
  idsDisabled,
}: {
  readonly form: UseFormReturn<ApprovedSourceForm>;
  readonly fieldMessage: (
    name: keyof ApprovedSourceForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
  readonly idsDisabled: boolean;
}) {
  const { t } = useTranslation();
  const suppliers = useSuppliers({ page: 1, pageSize: 100, sort: 'code' });
  const supplierOptions = (suppliers.data?.items ?? []).map((s) => ({
    value: toIdValue(s.id),
    label: entityLabel(s.name, s.code),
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
          form.setValue('supplierId', v, setValueValidateOpts(form.formState, 'supplierId'));
        }}
        error={fieldMessage('supplierId', t('masterData.asl.supplier'), 'select')}
      />
      <ItemPicker
        id="md-asl-item"
        label={t('masterData.asl.item')}
        required
        disabled={idsDisabled}
        excludeItemTypeCodes={MANUFACTURED_ITEM_TYPE_CODES}
        value={form.watch('itemId')}
        onChange={(v) => {
          form.setValue('itemId', v, setValueValidateOpts(form.formState, 'itemId'));
        }}
        error={fieldMessage('itemId', t('masterData.asl.item'), 'select')}
      />
      <FormField
        id="md-asl-mfr"
        label={t('masterData.asl.manufacturer')}
        error={fieldMessage('manufacturerName', t('masterData.asl.manufacturer'))}
      >
        <Input
          value={form.watch('manufacturerName')}
          onChange={(e) => {
            form.setValue(
              'manufacturerName',
              e.target.value,
              setValueValidateOpts(form.formState, 'manufacturerName'),
            );
          }}
        />
      </FormField>
      <JalaliDateField
        id="md-asl-until"
        label={t('masterData.asl.validUntil')}
        value={form.watch('validUntil')}
        onChange={(v) => {
          form.setValue('validUntil', v, setValueValidateOpts(form.formState, 'validUntil'));
        }}
        error={fieldMessage('validUntil', t('masterData.asl.validUntil'), 'select')}
      />
    </>
  );
}
