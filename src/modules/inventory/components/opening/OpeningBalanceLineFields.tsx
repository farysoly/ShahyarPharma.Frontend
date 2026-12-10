import { DecimalField, FormField, IntegerField, JalaliDateField, SelectField } from '@shahyar/form-fields';
import { Button, Input } from '@shahyar/ui';
import { Controller, useFormContext, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { setValueValidateOpts } from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { ItemPicker, UnitIdSelect } from '../../../../shared/pickers';
import { useLocations } from '../../api';
import type { OpeningForm } from './openingFormSchema';

export function OpeningBalanceLineFields({
  control,
  index,
  fieldMessage,
  onRemove,
  canRemove,
  statusOptions,
}: {
  readonly control: Control<OpeningForm>;
  readonly index: number;
  readonly fieldMessage: (name: string, label: string, kind?: 'enter' | 'select') => string | undefined;
  readonly onRemove: () => void;
  readonly canRemove: boolean;
  readonly statusOptions: readonly { value: string; label: string }[];
}) {
  const { t } = useTranslation();
  const { setValue, formState } = useFormContext<OpeningForm>();
  const locations = useLocations({ isActive: true, page: 1, pageSize: 100 });
  const locOptions = (locations.data?.items ?? []).map((loc) => ({
    value: toIdValue(loc.id),
    label: `${loc.code} — ${loc.name}`,
  }));
  const prefix = `lines.${toIdValue(index)}` as `lines.${number}`;
  return (
    <div className="grid gap-2 rounded-md border border-border p-3">
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" disabled={!canRemove} onClick={onRemove}>
          {t('inventory.opening.removeLine')}
        </Button>
      </div>
      <Controller
        name={`${prefix}.itemId`}
        control={control}
        render={({ field }) => (
          <ItemPicker
            id={`ob-item-${toIdValue(index)}`}
            label={t('inventory.lots.item')}
            required
            value={field.value}
            onChange={field.onChange}
            onItemChosen={(chosen) => {
              field.onChange(chosen.itemId);
              setValue(
                `${prefix}.unitId`,
                chosen.baseUnitId,
                setValueValidateOpts(formState, `${prefix}.unitId`),
              );
            }}
            error={fieldMessage(`${prefix}.itemId`, t('inventory.lots.item'), 'select')}
          />
        )}
      />
      <Controller
        name={`${prefix}.supplierLotNo`}
        control={control}
        render={({ field }) => (
          <FormField id={`ob-slot-${toIdValue(index)}`} label={t('inventory.opening.supplierLotNo')}>
            <Input {...field} dir="ltr" className="font-mono" />
          </FormField>
        )}
      />
      <Controller
        name={`${prefix}.lotStatusCode`}
        control={control}
        render={({ field }) => (
          <SelectField
            id={`ob-status-${toIdValue(index)}`}
            label={t('inventory.opening.lotStatus')}
            required
            options={statusOptions}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.lotStatusCode`, t('inventory.opening.lotStatus'), 'select')}
          />
        )}
      />
      <Controller
        name={`${prefix}.qty`}
        control={control}
        render={({ field }) => (
          <DecimalField
            id={`ob-qty-${toIdValue(index)}`}
            label={t('inventory.stock.qty')}
            kind="quantity"
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.qty`, t('inventory.stock.qty'))}
          />
        )}
      />
      <Controller
        name={`${prefix}.unitId`}
        control={control}
        render={({ field }) => (
          <UnitIdSelect
            id={`ob-unit-${toIdValue(index)}`}
            label={t('inventory.lots.unit')}
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.unitId`, t('inventory.lots.unit'), 'select')}
          />
        )}
      />
      <Controller
        name={`${prefix}.mfgDate`}
        control={control}
        render={({ field }) => (
          <JalaliDateField
            id={`ob-mfg-${toIdValue(index)}`}
            label={t('inventory.lot.mfgDate')}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name={`${prefix}.expiryDate`}
        control={control}
        render={({ field }) => (
          <JalaliDateField
            id={`ob-exp-${toIdValue(index)}`}
            label={t('inventory.lots.expiryDate')}
            required
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.expiryDate`, t('inventory.lots.expiryDate'), 'select')}
          />
        )}
      />
      <Controller
        name={`${prefix}.retestDate`}
        control={control}
        render={({ field }) => (
          <JalaliDateField
            id={`ob-retest-${toIdValue(index)}`}
            label={t('inventory.lots.retestDate')}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name={`${prefix}.assayPct`}
        control={control}
        render={({ field }) => (
          <DecimalField
            id={`ob-assay-${toIdValue(index)}`}
            label={t('inventory.lots.assay')}
            kind="percent"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.assayPct`, t('inventory.lots.assay'))}
          />
        )}
      />
      <Controller
        name={`${prefix}.locationId`}
        control={control}
        render={({ field }) => (
          <SelectField
            id={`ob-loc-${toIdValue(index)}`}
            label={t('inventory.stock.location')}
            options={locOptions}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        name={`${prefix}.containerCount`}
        control={control}
        render={({ field }) => (
          <IntegerField
            id={`ob-cnt-${toIdValue(index)}`}
            label={t('inventory.lots.containerCount')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(`${prefix}.containerCount`, t('inventory.lots.containerCount'))}
          />
        )}
      />
    </div>
  );
}
