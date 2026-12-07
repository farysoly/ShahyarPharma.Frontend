import { useDialogFormReset } from '@shahyar/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { DecimalField, FormErrorAlert, JalaliDateField, ReasonField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateBom, useUpdateBom, type BomDetailView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { CheckboxField } from '../CheckboxField';
import { ItemPicker, UnitIdSelect } from '../../../../shared/pickers';
import { bomEditFormSchema, bomFormSchema, type BomForm } from './bomFormSchema';

export function BomFormDialog({
  open,
  onOpenChange,
  bom,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly bom: BomDetailView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateBom();
  const update = useUpdateBom();
  const mutation = bom === null ? create : update;
  const defaults = {
    itemId: bom === null ? '' : formatInteger(bom.itemId),
    baseQuantity: bom?.baseQuantity ?? '',
    unitId: bom?.unitId === null || bom?.unitId === undefined ? '' : formatInteger(bom.unitId),
    effectiveFrom: bom?.effectiveFrom ?? '',
    dataSourceCode: bom?.dataSourceCode ?? '',
    isPlaceholder: bom?.isPlaceholder ?? false,
    changeReason: '',
  };
  const form = useForm<BomForm>({
    resolver: zodResolver(bom === null ? bomFormSchema : bomEditFormSchema),
    values: defaults,
  });
  useDialogFormReset(open, () => {
    form.reset(defaults);
  });
  const itemId = useWatch({ control: form.control, name: 'itemId' });
  const baseQuantity = useWatch({ control: form.control, name: 'baseQuantity' });
  const unitId = useWatch({ control: form.control, name: 'unitId' });
  const effectiveFrom = useWatch({ control: form.control, name: 'effectiveFrom' });
  const dataSourceCode = useWatch({ control: form.control, name: 'dataSourceCode' });
  const isPlaceholder = useWatch({ control: form.control, name: 'isPlaceholder' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof BomForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const onSubmit = form.handleSubmit((v) => {
    const itemId = parseIntegerText(v.itemId);
    const parsedUnitId = parseIntegerText(v.unitId);
    if (itemId === null) return;
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, bomFormSchema.shape, form.setError);
      },
    };
    if (bom === null) {
      create.mutate(
        {
          itemId,
          baseQuantity: emptyToNull(v.baseQuantity),
          unitId: parsedUnitId,
          effectiveFrom: emptyToNull(v.effectiveFrom),
          dataSourceCode: emptyToNull(v.dataSourceCode),
          isPlaceholder: v.isPlaceholder,
        },
        done,
      );
      return;
    }
    update.mutate(
      {
        id: bom.id,
        rowVersion: bom.rowVersion,
        body: {
          baseQuantity: emptyToNull(v.baseQuantity),
          unitId: parsedUnitId,
          effectiveFrom: emptyToNull(v.effectiveFrom),
          dataSourceCode: emptyToNull(v.dataSourceCode),
          isPlaceholder: v.isPlaceholder,
          changeReason: emptyToNull(v.changeReason),
        },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={bom === null ? t('masterData.bom.create') : t('masterData.bom.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <ItemPicker
            id="md-bom-item"
            label={t('masterData.bom.item')}
            value={itemId}
            onChange={(v) => {
              form.setValue('itemId', v, { shouldValidate: true });
            }}
            required
            error={fieldMessage('itemId')}
            disabled={bom !== null}
          />
          <DecimalField
            id="md-bom-qty"
            label={t('masterData.bom.baseQuantity')}
            kind="quantity"
            value={baseQuantity}
            onChange={(v) => {
              form.setValue('baseQuantity', v, { shouldValidate: true });
            }}
            error={fieldMessage('baseQuantity')}
          />
          <UnitIdSelect
            id="md-bom-unit"
            label={t('masterData.unit')}
            value={unitId}
            onChange={(v) => {
              form.setValue('unitId', v, { shouldValidate: true });
            }}
            error={fieldMessage('unitId')}
          />
          <JalaliDateField
            id="md-bom-from"
            label={t('masterData.bom.effectiveFrom')}
            value={effectiveFrom}
            onChange={(v) => {
              form.setValue('effectiveFrom', v, { shouldValidate: true });
            }}
            error={fieldMessage('effectiveFrom')}
          />
          <LookupSelect
            id="md-bom-source"
            label={t('masterData.dataSource')}
            typeCode="dataSources"
            value={dataSourceCode}
            onChange={(v) => {
              form.setValue('dataSourceCode', v, { shouldValidate: true });
            }}
            error={fieldMessage('dataSourceCode')}
          />
          <CheckboxField
            id="md-bom-placeholder"
            label={t('masterData.placeholder')}
            checked={isPlaceholder}
            onChange={(v) => {
              form.setValue('isPlaceholder', v);
            }}
          />
          {bom !== null && (
            <ReasonField
              id="md-bom-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, { shouldValidate: true });
              }}
              error={fieldMessage('changeReason')}
            />
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {t('app.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
