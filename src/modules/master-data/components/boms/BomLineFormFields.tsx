import { DecimalField, IntegerField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { useTranslation } from 'react-i18next';
import type { UseFormReturn } from 'react-hook-form';

import { CheckboxField } from '../CheckboxField';
import { ItemPicker } from '../ItemPicker';
import { UnitIdSelect } from '../UnitIdSelect';
import type { BomLineForm } from './bomLineFormSchema';

export function BomLineFormFields({
  form,
  fieldMessage,
  quantityDisabled,
}: {
  readonly form: UseFormReturn<BomLineForm>;
  readonly fieldMessage: (name: keyof BomLineForm) => string | undefined;
  readonly quantityDisabled: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      <IntegerField
        id="md-bl-no"
        label={t('masterData.bomLine.lineNo')}
        required
        value={form.watch('lineNo')}
        onChange={(v) => {
          form.setValue('lineNo', v, { shouldValidate: true });
        }}
        error={fieldMessage('lineNo')}
      />
      <ItemPicker
        id="md-bl-component"
        label={t('masterData.bomLine.component')}
        value={form.watch('componentItemId')}
        onChange={(v) => {
          form.setValue('componentItemId', v, { shouldValidate: true });
        }}
        required
        error={fieldMessage('componentItemId')}
      />
      <DecimalField
        id="md-bl-qty"
        label={t('masterData.bomLine.quantity')}
        kind="quantity"
        value={form.watch('quantity')}
        onChange={(v) => {
          form.setValue('quantity', v, { shouldValidate: true });
        }}
        error={fieldMessage('quantity')}
        disabled={quantityDisabled}
      />
      <UnitIdSelect
        id="md-bl-unit"
        label={t('masterData.unit')}
        value={form.watch('unitId')}
        onChange={(v) => {
          form.setValue('unitId', v, { shouldValidate: true });
        }}
        error={fieldMessage('unitId')}
      />
      <LookupSelect
        id="md-bl-basis"
        label={t('masterData.bomLine.basis')}
        typeCode="qtyBasis"
        value={form.watch('qtyBasisCode')}
        onChange={(v) => {
          form.setValue('qtyBasisCode', v, { shouldValidate: true });
        }}
        error={fieldMessage('qtyBasisCode')}
      />
      <LookupSelect
        id="md-bl-cat"
        label={t('masterData.bomLine.category')}
        typeCode="bomCategories"
        value={form.watch('categoryCode')}
        onChange={(v) => {
          form.setValue('categoryCode', v, { shouldValidate: true });
        }}
        error={fieldMessage('categoryCode')}
      />
      <LookupSelect
        id="md-bl-role"
        label={t('masterData.bomLine.role')}
        typeCode="lineRoles"
        value={form.watch('lineRoleCode')}
        onChange={(v) => {
          form.setValue('lineRoleCode', v, { shouldValidate: true });
        }}
        error={fieldMessage('lineRoleCode')}
      />
      <LookupSelect
        id="md-bl-pack"
        label={t('masterData.bomLine.packLevel')}
        typeCode="packLevels"
        value={form.watch('packLevelCode')}
        onChange={(v) => {
          form.setValue('packLevelCode', v, { shouldValidate: true });
        }}
        error={fieldMessage('packLevelCode')}
      />
      <DecimalField
        id="md-bl-overage"
        label={t('masterData.bomLine.overagePct')}
        kind="percent"
        value={form.watch('overagePct')}
        onChange={(v) => {
          form.setValue('overagePct', v, { shouldValidate: true });
        }}
        error={fieldMessage('overagePct')}
        disabled={quantityDisabled}
      />
      <DecimalField
        id="md-bl-waste"
        label={t('masterData.bomLine.wastePct')}
        kind="percent"
        value={form.watch('wastePct')}
        onChange={(v) => {
          form.setValue('wastePct', v, { shouldValidate: true });
        }}
        error={fieldMessage('wastePct')}
        disabled={quantityDisabled}
      />
      <CheckboxField
        id="md-bl-assay"
        label={t('masterData.bomLine.assayAdjusted')}
        checked={form.watch('isAssayAdjusted')}
        onChange={(v) => {
          form.setValue('isAssayAdjusted', v);
        }}
      />
      {form.watch('isAssayAdjusted') ? (
        <DecimalField
          id="md-bl-ref-assay"
          label={t('masterData.bomLine.referenceAssayPct')}
          kind="percent"
          required
          value={form.watch('referenceAssayPct')}
          onChange={(v) => {
            form.setValue('referenceAssayPct', v, { shouldValidate: true });
          }}
          error={fieldMessage('referenceAssayPct')}
          disabled={quantityDisabled}
        />
      ) : null}
      <CheckboxField
        id="md-bl-placeholder"
        label={t('masterData.placeholder')}
        checked={form.watch('isPlaceholder')}
        onChange={(v) => {
          form.setValue('isPlaceholder', v);
        }}
      />
    </>
  );
}
