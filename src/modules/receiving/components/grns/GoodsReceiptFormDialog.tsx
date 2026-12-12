import { zodResolver } from '@hookform/resolvers/zod';
import { FormErrorAlert } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
  SYSTEM_AUDIT_REASON,
} from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import {
  useCreateGrn,
  useUpdateGrn,
  type GoodsReceiptDetailView,
  type GoodsReceiptLineInput,
} from '../../api';
import { applyFieldErrors } from '../../formErrors';
import {
  emptyToNull,
  requiredInteger,
  todayIsoDate,
  toUtcInstant,
  utcInstantToIsoDate,
} from '../../formText';
import { GoodsReceiptFormFields } from './GoodsReceiptFormFields';
import {
  emptyGrnLine,
  goodsReceiptEditFormSchema,
  goodsReceiptFormSchema,
  type GoodsReceiptForm,
} from './goodsReceiptFormSchema';

function toForm(grn: GoodsReceiptDetailView | null, purchaseOrderId = ''): GoodsReceiptForm {
  return {
    purchaseOrderId: grn === null ? purchaseOrderId : toIdValue(grn.purchaseOrderId),
    receivedAt: grn === null ? todayIsoDate() : utcInstantToIsoDate(grn.receivedAtUtc),
    deliveryDocRef: grn?.deliveryDocRef ?? '',
    changeReason: SYSTEM_AUDIT_REASON,
    lines:
      grn === null || grn.lines.length === 0
        ? [emptyGrnLine()]
        : grn.lines.map((line) => ({
            poLineId: toIdValue(line.poLineId),
            supplierLotNo: line.supplierLotNo ?? '',
            manufacturerName: line.manufacturerName ?? '',
            mfgDate: line.mfgDate ?? '',
            expiryDate: line.expiryDate,
            containerCount: toIdValue(line.containerCount),
            qtyReceived: line.qtyReceived,
            unitId: toIdValue(line.unitId),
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
  purchaseOrderId = '',
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly grn: GoodsReceiptDetailView | null;
  readonly purchaseOrderId?: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateGrn();
  const update = useUpdateGrn();
  const mutation = grn === null ? create : update;
  const form = useForm<GoodsReceiptForm>({
    resolver: zodResolver(grn === null ? goodsReceiptFormSchema : goodsReceiptEditFormSchema),
    values: toForm(grn, purchaseOrderId),
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: string, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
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
        {
          ...done,
          onSuccess: (id) => {
            onOpenChange(false);
            void navigate({ to: '/receiving/grns', search: { id } } as never);
          },
        },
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
        className="max-w-4xl"
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <FormProvider {...form}>
          <form
            className={formGridClass}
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
              <ChangeReasonField
                id="grn-reason"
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
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
