import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  useCreateGrn,
  useUpdateGrn,
  type GoodsReceiptDetailView,
  type GoodsReceiptLineInput,
} from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull, requiredInteger, toUtcInstant } from '../../formText';
import { GoodsReceiptFormFields } from './GoodsReceiptFormFields';
import {
  emptyGrnLine,
  goodsReceiptEditFormSchema,
  goodsReceiptFormSchema,
  type GoodsReceiptForm,
} from './goodsReceiptFormSchema';

function toForm(grn: GoodsReceiptDetailView | null): GoodsReceiptForm {
  return {
    purchaseOrderId: grn === null ? '' : String(grn.purchaseOrderId),
    receivedAt: grn?.receivedAtUtc.slice(0, 10) ?? '',
    deliveryDocRef: grn?.deliveryDocRef ?? '',
    changeReason: '',
    lines:
      grn === null || grn.lines.length === 0
        ? [emptyGrnLine()]
        : grn.lines.map((line) => ({
            poLineId: String(line.poLineId),
            supplierLotNo: line.supplierLotNo ?? '',
            manufacturerName: line.manufacturerName ?? '',
            mfgDate: line.mfgDate ?? '',
            expiryDate: line.expiryDate,
            containerCount: String(line.containerCount),
            qtyReceived: line.qtyReceived,
            unitId: String(line.unitId),
            qtyPerContainer: line.qtyPerContainer ?? '',
            damageNote: line.damageNote ?? '',
            inspectionOk: line.inspectionOk,
            inspectionCoa: line.inspectionCoa,
            inspectionSeal: line.inspectionSeal,
            inspectionLabel: line.inspectionLabel,
            inspectionPackage: line.inspectionPackage,
          })),
  };
}

function toLines(form: GoodsReceiptForm): GoodsReceiptLineInput[] {
  return form.lines.map((line) => ({
    poLineId: requiredInteger(line.poLineId),
    supplierLotNo: emptyToNull(line.supplierLotNo),
    manufacturerName: emptyToNull(line.manufacturerName),
    mfgDate: emptyToNull(line.mfgDate),
    expiryDate: line.expiryDate.trim(),
    containerCount: requiredInteger(line.containerCount),
    qtyReceived: line.qtyReceived.trim(),
    unitId: requiredInteger(line.unitId),
    qtyPerContainer: emptyToNull(line.qtyPerContainer),
    damageNote: emptyToNull(line.damageNote),
    inspectionOk: line.inspectionOk,
    inspectionCoa: line.inspectionCoa,
    inspectionSeal: line.inspectionSeal,
    inspectionLabel: line.inspectionLabel,
    inspectionPackage: line.inspectionPackage,
  }));
}

export function GoodsReceiptFormDialog({
  open,
  onOpenChange,
  grn,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly grn: GoodsReceiptDetailView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateGrn();
  const update = useUpdateGrn();
  const mutation = grn === null ? create : update;
  const form = useForm<GoodsReceiptForm>({
    resolver: zodResolver(grn === null ? goodsReceiptFormSchema : goodsReceiptEditFormSchema),
    values: toForm(grn),
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: string) => {
    const parts = name.split('.');
    let current: unknown = form.formState.errors;
    for (const part of parts) {
      if (current === undefined || current === null || typeof current !== 'object') return undefined;
      current = (current as Record<string, unknown>)[part];
    }
    if (current !== undefined && current !== null && typeof current === 'object' && 'message' in current) {
      const message = (current as { message?: unknown }).message;
      return typeof message === 'string' ? t(message) : undefined;
    }
    return undefined;
  };
  const onSubmit = form.handleSubmit((v) => {
    const lines = toLines(v);
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, goodsReceiptFormSchema.shape, form.setError);
      },
    };
    if (grn === null) {
      create.mutate(
        {
          purchaseOrderId: requiredInteger(v.purchaseOrderId),
          receivedAtUtc: toUtcInstant(v.receivedAt),
          deliveryDocRef: emptyToNull(v.deliveryDocRef),
          lines,
        },
        done,
      );
      return;
    }
    update.mutate(
      {
        id: grn.id,
        rowVersion: grn.rowVersion,
        body: {
          receivedAtUtc: toUtcInstant(v.receivedAt),
          deliveryDocRef: emptyToNull(v.deliveryDocRef),
          lines,
          changeReason: emptyToNull(v.changeReason),
        },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={grn === null ? t('receiving.grns.create') : t('receiving.grn.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        <FormProvider {...form}>
          <form
            className="grid gap-3"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void onSubmit();
            }}
          >
            <GoodsReceiptFormFields
              control={form.control}
              fieldMessage={fieldMessage}
              purchaseOrderDisabled={grn !== null}
            />
            {grn !== null && (
              <ReasonField
                id="grn-reason"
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
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
