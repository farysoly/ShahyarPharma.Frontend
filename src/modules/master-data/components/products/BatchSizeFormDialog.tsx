import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { DecimalField, ReasonField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateBatchSize, useUpdateBatchSize, type AllowedBatchSizeView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { CheckboxField } from '../CheckboxField';
import { UnitIdSelect } from '../../../../shared/pickers';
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
  const create = useCreateBatchSize();
  const update = useUpdateBatchSize();
  const mutation = batchSize === null ? create : update;
  const form = useForm<BatchSizeForm>({
    resolver: zodResolver(batchSize === null ? batchSizeFormSchema : batchSizeEditFormSchema),
    values: {
      quantity: batchSize?.quantity ?? '',
      unitId: batchSize?.unitId === null || batchSize?.unitId === undefined ? '' : String(batchSize.unitId),
      expectedYieldPct: batchSize?.expectedYieldPct ?? '',
      isDefault: batchSize?.isDefault ?? false,
      isPlaceholder: batchSize?.isPlaceholder ?? false,
      changeReason: '',
    },
  });
  const quantity = useWatch({ control: form.control, name: 'quantity' });
  const unitId = useWatch({ control: form.control, name: 'unitId' });
  const expectedYieldPct = useWatch({ control: form.control, name: 'expectedYieldPct' });
  const isDefault = useWatch({ control: form.control, name: 'isDefault' });
  const isPlaceholder = useWatch({ control: form.control, name: 'isPlaceholder' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof BatchSizeForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const onSubmit = form.handleSubmit((v) => {
    const body = {
      quantity: emptyToNull(v.quantity),
      unitId: parseIntegerText(v.unitId),
      expectedYieldPct: emptyToNull(v.expectedYieldPct),
      isDefault: v.isDefault,
      isPlaceholder: v.isPlaceholder,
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
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <DecimalField
            id="md-bs-qty"
            label={t('masterData.batchSize.quantity')}
            kind="quantity"
            required
            value={quantity}
            onChange={(v) => {
              form.setValue('quantity', v, { shouldValidate: true });
            }}
            error={fieldMessage('quantity')}
          />
          <UnitIdSelect
            id="md-bs-unit"
            label={t('masterData.unit')}
            value={unitId}
            onChange={(v) => {
              form.setValue('unitId', v, { shouldValidate: true });
            }}
            error={fieldMessage('unitId')}
          />
          <DecimalField
            id="md-bs-yield"
            label={t('masterData.batchSize.expectedYieldPct')}
            kind="percent"
            value={expectedYieldPct}
            onChange={(v) => {
              form.setValue('expectedYieldPct', v, { shouldValidate: true });
            }}
            error={fieldMessage('expectedYieldPct')}
          />
          <CheckboxField
            id="md-bs-default"
            label={t('masterData.batchSize.isDefault')}
            checked={isDefault}
            onChange={(v) => {
              form.setValue('isDefault', v);
            }}
          />
          <CheckboxField
            id="md-bs-placeholder"
            label={t('masterData.placeholder')}
            checked={isPlaceholder}
            onChange={(v) => {
              form.setValue('isPlaceholder', v);
            }}
          />
          {batchSize !== null && (
            <ReasonField
              id="md-bs-reason"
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
