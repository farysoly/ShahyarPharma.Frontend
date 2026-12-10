import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import type { GoodsReceiptForm } from './goodsReceiptFormSchema';

function Check({
  id,
  label,
  checked,
  onChange,
}: {
  readonly id: string;
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (value: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-sm">
      <input
        id={id}
        type="checkbox"
        className="size-4"
        checked={checked}
        onChange={(e) => {
          onChange(e.target.checked);
        }}
      />
      <span>{label}</span>
    </label>
  );
}

export function InspectionFields({
  control,
  index,
}: {
  readonly control: Control<GoodsReceiptForm>;
  readonly index: number;
}) {
  const { t } = useTranslation();
  const prefix = `lines.${toIdValue(index)}` as `lines.${number}`;
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
      <Controller
        name={`${prefix}.inspectionOk`}
        control={control}
        render={({ field }) => (
          <Check
            id={`grn-insp-ok-${toIdValue(index)}`}
            label={t('receiving.grn.inspectionOk')}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name={`${prefix}.inspectionCoa`}
        control={control}
        render={({ field }) => (
          <Check
            id={`grn-insp-coa-${toIdValue(index)}`}
            label={t('receiving.grn.inspectionCoa')}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name={`${prefix}.inspectionSeal`}
        control={control}
        render={({ field }) => (
          <Check
            id={`grn-insp-seal-${toIdValue(index)}`}
            label={t('receiving.grn.inspectionSeal')}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name={`${prefix}.inspectionLabel`}
        control={control}
        render={({ field }) => (
          <Check
            id={`grn-insp-lbl-${toIdValue(index)}`}
            label={t('receiving.grn.inspectionLabel')}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name={`${prefix}.inspectionPackage`}
        control={control}
        render={({ field }) => (
          <Check
            id={`grn-insp-pkg-${toIdValue(index)}`}
            label={t('receiving.grn.inspectionPackage')}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </div>
  );
}
