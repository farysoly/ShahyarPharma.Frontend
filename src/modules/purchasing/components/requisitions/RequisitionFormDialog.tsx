import { zodResolver } from '@hookform/resolvers/zod';
import { FormErrorAlert } from '@shahyar/form-fields';
import { useDialogFormReset } from '@shahyar/hooks';
import { parseIntegerText } from '@shahyar/lib';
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
import { toIdValue } from '../../../../shared/ids';
import {
  useCreateRequisition,
  useUpdateRequisition,
  type PurchaseRequisitionDetailView,
  type PurchaseRequisitionLineInput,
} from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull, optionalInteger } from '../../formText';
import { RequisitionLinesEditor } from './RequisitionLinesEditor';
import {
  emptyRequisitionLine,
  requisitionEditFormSchema,
  requisitionFormSchema,
  type RequisitionForm,
  type RequisitionLineForm,
} from './requisitionFormSchema';

export function RequisitionFormDialog({
  open,
  onOpenChange,
  requisition,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly requisition: PurchaseRequisitionDetailView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateRequisition();
  const update = useUpdateRequisition();
  const mutation = requisition === null ? create : update;
  const formValues = useMemo(() => toForm(requisition), [requisition]);
  const form = useForm<RequisitionForm>({
    resolver: zodResolver(requisition === null ? requisitionFormSchema : requisitionEditFormSchema),
    values: formValues,
  });
  useDialogFormReset(open, () => {
    form.reset(toForm(requisition));
  });
  const lines = useWatch({ control: form.control, name: 'lines' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (
    index: number,
    name: keyof RequisitionLineForm,
    label: string,
    kind: 'enter' | 'select' = 'enter',
  ) => labelledFieldError(form.formState, `lines.${String(index)}.${name}`, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    const bodyLines = toInputs(v.lines);
    if (bodyLines === null) return;
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, requisitionFormSchema.shape, form.setError);
      },
    };
    if (requisition === null) {
      create.mutate({ lines: bodyLines }, done);
      return;
    }
    update.mutate(
      {
        id: requisition.id,
        rowVersion: requisition.rowVersion,
        body: { lines: bodyLines, changeReason: emptyToNull(v.changeReason) },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={requisition === null ? t('purchasing.requisitions.create') : t('purchasing.requisition.edit')}
        closeLabel={t('app.close')}
        className="max-w-4xl"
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
          <RequisitionLinesEditor
            lines={lines}
            onChange={(update) => {
              form.setValue(
                'lines',
                update(form.getValues('lines')),
                setValueValidateOpts(form.formState, 'lines'),
              );
            }}
            fieldMessage={fieldMessage}
          />
          {requisition !== null && (
            <ChangeReasonField
              id="pr-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, setValueValidateOpts(form.formState, 'changeReason'));
              }}
              error={labelledFieldError(form.formState, 'changeReason', t('shared.reason.label'), t)}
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

function toForm(requisition: PurchaseRequisitionDetailView | null): RequisitionForm {
  return {
    lines: requisition === null ? [emptyRequisitionLine()] : requisition.lines.map(fromView),
    changeReason: SYSTEM_AUDIT_REASON,
  };
}

function fromView(line: PurchaseRequisitionDetailView['lines'][number]): RequisitionLineForm {
  return {
    clientKey: crypto.randomUUID(),
    itemId: toIdValue(line.itemId),
    qty: line.qty,
    unitId: toIdValue(line.unitId),
    needByDate: line.needByDate,
    suggestedSupplierId: line.suggestedSupplierId === null ? '' : toIdValue(line.suggestedSupplierId),
  };
}

function toInputs(lines: RequisitionLineForm[]): PurchaseRequisitionLineInput[] | null {
  const out: PurchaseRequisitionLineInput[] = [];
  for (const line of lines) {
    const itemId = parseIntegerText(line.itemId);
    const unitId = parseIntegerText(line.unitId);
    if (itemId === null || unitId === null) return null;
    out.push({
      itemId,
      qty: line.qty.trim(),
      unitId,
      needByDate: line.needByDate,
      suggestedSupplierId: optionalInteger(line.suggestedSupplierId),
    });
  }
  return out;
}
