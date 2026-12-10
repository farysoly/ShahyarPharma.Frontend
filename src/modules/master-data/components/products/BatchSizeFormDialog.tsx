import { useDialogFormReset } from '@shahyar/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { DecimalField, FormErrorAlert } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
  SYSTEM_AUDIT_REASON,
} from '../../../../shared/form';
import { entityLabel } from '../../../../shared/labels';
import { usePickerUnits } from '../../../../shared/pickers';
import { useCreateBatchSize, useItem, useUpdateBatchSize, type AllowedBatchSizeView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull, formatPercent } from '../../formText';
import { CheckboxField } from '../CheckboxField';
import { batchSizeEditFormSchema, batchSizeFormSchema, type BatchSizeForm } from './batchSizeFormSchema';

export function BatchSizeFormDialog({
  open,
  onOpenChange,
  productId,
  parentRowVersion,
  batchSize,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly productId: number;
  readonly parentRowVersion: string;
  readonly batchSize: AllowedBatchSizeView | null;
}) {
  const { t } = useTranslation();
  const item = useItem(productId);
  const units = usePickerUnits();
  const unit = useMemo(
    () => units.data?.items.find((u) => u.id === item.data?.baseUnitId),
    [item.data?.baseUnitId, units.data],
  );
  const unitLabel = unit === undefined ? null : entityLabel(unit.nameFa, unit.code);
  const create = useCreateBatchSize();
  const update = useUpdateBatchSize();
  const mutation = batchSize === null ? create : update;
  const defaults = {
    quantity: batchSize?.quantity ?? '',
    expectedYieldPct: batchSize?.expectedYieldPct ?? '',
    isDefault: batchSize?.isDefault ?? true,
    changeReason: SYSTEM_AUDIT_REASON,
  };
  const form = useForm<BatchSizeForm>({
    resolver: zodResolver(batchSizeEditFormSchema),
    values: defaults,
  });
  useDialogFormReset(open, () => {
    form.reset(defaults);
  });
  const quantity = useWatch({ control: form.control, name: 'quantity' });
  const expectedYieldPct = useWatch({ control: form.control, name: 'expectedYieldPct' });
  const isDefault = useWatch({ control: form.control, name: 'isDefault' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof BatchSizeForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    const body = {
      quantity: emptyToNull(v.quantity),
      unitId: item.data?.baseUnitId ?? null,
      expectedYieldPct: formatPercent(v.expectedYieldPct),
      isDefault: v.isDefault,
      isPlaceholder: false,
      changeReason: emptyToNull(v.changeReason),
    };
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, batchSizeFormSchema.shape, form.setError);
      },
    };
    if (batchSize === null) {
      create.mutate({ productId, rowVersion: parentRowVersion, body }, done);
      return;
    }
    update.mutate({ productId, batchSizeId: batchSize.id, rowVersion: parentRowVersion, body }, done);
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={batchSize === null ? t('masterData.batchSize.create') : t('masterData.batchSize.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <form
          className={formGridClass}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <div className="grid gap-1">
            <DecimalField
              id="md-bs-qty"
              label={t('masterData.batchSize.quantity')}
              kind="quantity"
              required
              value={quantity}
              onChange={(v) => {
                form.setValue('quantity', v, setValueValidateOpts(form.formState, 'quantity'));
              }}
              error={fieldMessage('quantity', t('masterData.batchSize.quantity'))}
            />
            <p className="text-xs text-muted-foreground">
              {unitLabel === null
                ? t('masterData.batchSize.quantityUnitUnknown')
                : t('masterData.batchSize.quantityInUnit', { unit: unitLabel })}
            </p>
          </div>
          <DecimalField
            id="md-bs-yield"
            label={t('masterData.batchSize.expectedYieldPct')}
            kind="percent"
            value={expectedYieldPct}
            onChange={(v) => {
              form.setValue('expectedYieldPct', v, setValueValidateOpts(form.formState, 'expectedYieldPct'));
            }}
            error={fieldMessage('expectedYieldPct', t('masterData.batchSize.expectedYieldPct'))}
          />
          <CheckboxField
            id="md-bs-default"
            label={t('masterData.batchSize.isDefault')}
            checked={isDefault}
            onChange={(v) => {
              form.setValue('isDefault', v);
            }}
          />
          {batchSize !== null && (
            <ChangeReasonField
              id="md-bs-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, setValueValidateOpts(form.formState, 'changeReason'));
              }}
              error={fieldMessage('changeReason', t('shared.reason.label'))}
            />
          )}
          <div className={formFooterClass}>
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
