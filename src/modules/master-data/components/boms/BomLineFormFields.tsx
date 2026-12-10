import { DecimalField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { UseFormReturn } from 'react-hook-form';

import { setValueValidateOpts } from '../../../../shared/form';
import { ItemPicker, UnitIdSelect } from '../../../../shared/pickers';
import { CheckboxField } from '../CheckboxField';
import type { BomLineForm } from './bomLineFormSchema';

export function BomLineFormFields({
  form,
  fieldMessage,
  quantityDisabled,
  ownerItemId,
}: {
  readonly form: UseFormReturn<BomLineForm>;
  readonly fieldMessage: (
    name: keyof BomLineForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
  readonly quantityDisabled: boolean;
  readonly ownerItemId: number;
}) {
  const { t } = useTranslation();
  const excludeItemIds = useMemo(() => [ownerItemId], [ownerItemId]);
  return (
    <>
      <div className="md:col-span-2">
        <ItemPicker
          id="md-bl-component"
          label={t('masterData.bomLine.component')}
          value={form.watch('componentItemId')}
          onChange={(v) => {
            form.setValue('componentItemId', v, setValueValidateOpts(form.formState, 'componentItemId'));
          }}
          onItemChosen={(chosen) => {
            form.setValue(
              'componentItemId',
              chosen.itemId,
              setValueValidateOpts(form.formState, 'componentItemId'),
            );
            form.setValue('unitId', chosen.baseUnitId, setValueValidateOpts(form.formState, 'unitId'));
          }}
          excludeItemIds={excludeItemIds}
          required
          error={fieldMessage('componentItemId', t('masterData.bomLine.component'), 'select')}
        />
      </div>
      <DecimalField
        id="md-bl-qty"
        label={t('masterData.bomLine.quantity')}
        kind="quantity"
        value={form.watch('quantity')}
        onChange={(v) => {
          form.setValue('quantity', v, setValueValidateOpts(form.formState, 'quantity'));
        }}
        error={fieldMessage('quantity', t('masterData.bomLine.quantity'))}
        disabled={quantityDisabled}
      />
      <UnitIdSelect
        id="md-bl-unit"
        label={t('masterData.unit')}
        value={form.watch('unitId')}
        onChange={(v) => {
          form.setValue('unitId', v, setValueValidateOpts(form.formState, 'unitId'));
        }}
        error={fieldMessage('unitId', t('masterData.unit'), 'select')}
      />
      <LookupSelect
        id="md-bl-basis"
        label={t('masterData.bomLine.basis')}
        typeCode="qtyBasis"
        value={form.watch('qtyBasisCode')}
        onChange={(v) => {
          form.setValue('qtyBasisCode', v, setValueValidateOpts(form.formState, 'qtyBasisCode'));
        }}
        required
        error={fieldMessage('qtyBasisCode', t('masterData.bomLine.basis'), 'select')}
      />
      <LookupSelect
        id="md-bl-cat"
        label={t('masterData.bomLine.category')}
        typeCode="bomCategories"
        value={form.watch('categoryCode')}
        onChange={(v) => {
          form.setValue('categoryCode', v, setValueValidateOpts(form.formState, 'categoryCode'));
        }}
        error={fieldMessage('categoryCode', t('masterData.bomLine.category'), 'select')}
      />
      <LookupSelect
        id="md-bl-role"
        label={t('masterData.bomLine.role')}
        typeCode="lineRoles"
        value={form.watch('lineRoleCode')}
        onChange={(v) => {
          form.setValue('lineRoleCode', v, setValueValidateOpts(form.formState, 'lineRoleCode'));
        }}
        error={fieldMessage('lineRoleCode', t('masterData.bomLine.role'), 'select')}
      />
      <LookupSelect
        id="md-bl-pack"
        label={t('masterData.bomLine.packLevel')}
        typeCode="packLevels"
        value={form.watch('packLevelCode')}
        onChange={(v) => {
          form.setValue('packLevelCode', v, setValueValidateOpts(form.formState, 'packLevelCode'));
        }}
        error={fieldMessage('packLevelCode', t('masterData.bomLine.packLevel'), 'select')}
      />
      <DecimalField
        id="md-bl-overage"
        label={t('masterData.bomLine.overagePct')}
        kind="percent"
        value={form.watch('overagePct')}
        onChange={(v) => {
          form.setValue('overagePct', v, setValueValidateOpts(form.formState, 'overagePct'));
        }}
        error={fieldMessage('overagePct', t('masterData.bomLine.overagePct'))}
        disabled={quantityDisabled}
      />
      <DecimalField
        id="md-bl-waste"
        label={t('masterData.bomLine.wastePct')}
        kind="percent"
        value={form.watch('wastePct')}
        onChange={(v) => {
          form.setValue('wastePct', v, setValueValidateOpts(form.formState, 'wastePct'));
        }}
        error={fieldMessage('wastePct', t('masterData.bomLine.wastePct'))}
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
        <div className="md:col-span-2">
          <DecimalField
            id="md-bl-ref-assay"
            label={t('masterData.bomLine.referenceAssayPct')}
            kind="percent"
            required
            value={form.watch('referenceAssayPct')}
            onChange={(v) => {
              form.setValue(
                'referenceAssayPct',
                v,
                setValueValidateOpts(form.formState, 'referenceAssayPct'),
              );
            }}
            error={fieldMessage('referenceAssayPct', t('masterData.bomLine.referenceAssayPct'))}
            disabled={quantityDisabled}
          />
        </div>
      ) : null}
    </>
  );
}
