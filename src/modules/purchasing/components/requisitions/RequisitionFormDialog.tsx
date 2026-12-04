import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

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
  const form = useForm<RequisitionForm>({
    resolver: zodResolver(requisition === null ? requisitionFormSchema : requisitionEditFormSchema),
    values: {
      lines: requisition === null ? [emptyRequisitionLine()] : requisition.lines.map(fromView),
      changeReason: '',
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const lines = useWatch({ control: form.control, name: 'lines' });
  const fieldMessage = (index: number, name: keyof RequisitionLineForm) => {
    const m = form.formState.errors.lines?.[index]?.[name]?.message;
    return m === undefined ? undefined : t(m);
  };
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
          <RequisitionLinesEditor
            lines={lines}
            onChange={(next) => {
              form.setValue('lines', next, { shouldValidate: true });
            }}
            fieldMessage={fieldMessage}
          />
          {requisition !== null && (
            <ReasonField
              id="pr-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, { shouldValidate: true });
              }}
              error={
                form.formState.errors.changeReason?.message === undefined
                  ? undefined
                  : t(form.formState.errors.changeReason.message)
              }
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

function fromView(line: PurchaseRequisitionDetailView['lines'][number]): RequisitionLineForm {
  return {
    itemId: formatInteger(line.itemId),
    qty: line.qty,
    unitId: formatInteger(line.unitId),
    needByDate: line.needByDate,
    suggestedSupplierId: line.suggestedSupplierId === null ? '' : formatInteger(line.suggestedSupplierId),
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
