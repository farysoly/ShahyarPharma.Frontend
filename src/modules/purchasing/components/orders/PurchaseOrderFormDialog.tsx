import { zodResolver } from '@hookform/resolvers/zod';
import { isApiError, problemMessage } from '@shahyar/api';
import { FormField, IntegerField, JalaliDateField, ReasonField } from '@shahyar/form-fields';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  useCreateOrder,
  useUpdateOrder,
  type PurchaseOrderDetailView,
  type PurchaseOrderLineInput,
} from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { PurchaseOrderLinesEditor } from './PurchaseOrderLinesEditor';
import {
  emptyPurchaseOrderLine,
  purchaseOrderEditFormSchema,
  purchaseOrderFormSchema,
  type PurchaseOrderForm,
  type PurchaseOrderLineForm,
} from './purchaseOrderFormSchema';

const ASL_CODE = 'purchasing.order.supplier_not_approved';

export function PurchaseOrderFormDialog({
  open,
  onOpenChange,
  order,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly order: PurchaseOrderDetailView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateOrder();
  const update = useUpdateOrder();
  const mutation = order === null ? create : update;
  const form = useForm<PurchaseOrderForm>({
    resolver: zodResolver(order === null ? purchaseOrderFormSchema : purchaseOrderEditFormSchema),
    values: {
      supplierId: order === null ? '' : formatInteger(order.supplierId),
      expectedDate: order?.expectedDate ?? '',
      currencyCode: order?.currencyCode ?? '',
      lines: order === null ? [emptyPurchaseOrderLine()] : order.lines.map(fromView),
      changeReason: '',
    },
  });
  const supplierId = useWatch({ control: form.control, name: 'supplierId' });
  const expectedDate = useWatch({ control: form.control, name: 'expectedDate' });
  const currencyCode = useWatch({ control: form.control, name: 'currencyCode' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const lines = useWatch({ control: form.control, name: 'lines' });
  const fieldMessage = (name: keyof PurchaseOrderForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const lineMessage = (index: number, name: keyof PurchaseOrderLineForm) => {
    const m = form.formState.errors.lines?.[index]?.[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const onSubmit = form.handleSubmit((v) => {
    const supplierId = parseIntegerText(v.supplierId);
    const bodyLines = toInputs(v.lines);
    if (supplierId === null || bodyLines === null) return;
    const header = {
      supplierId,
      expectedDate: emptyToNull(v.expectedDate),
      currencyCode: emptyToNull(v.currencyCode),
      lines: bodyLines,
    };
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, purchaseOrderFormSchema.shape, form.setError);
      },
    };
    if (order === null) {
      create.mutate(header, done);
      return;
    }
    update.mutate(
      {
        id: order.id,
        rowVersion: order.rowVersion,
        body: { ...header, changeReason: emptyToNull(v.changeReason) },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={order === null ? t('purchasing.orders.create') : t('purchasing.order.edit')}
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
          <IntegerField
            id="po-supplier"
            label={t('purchasing.orders.supplier')}
            required
            value={supplierId}
            onChange={(v) => {
              form.setValue('supplierId', v, { shouldValidate: true });
            }}
            error={fieldMessage('supplierId')}
          />
          <JalaliDateField
            id="po-expected"
            label={t('purchasing.orders.expectedDate')}
            value={expectedDate}
            onChange={(v) => {
              form.setValue('expectedDate', v, { shouldValidate: true });
            }}
            error={fieldMessage('expectedDate')}
          />
          <FormField
            id="po-currency"
            label={t('purchasing.order.currency')}
            error={fieldMessage('currencyCode')}
          >
            <Input
              id="po-currency"
              dir="ltr"
              className="font-mono"
              maxLength={3}
              value={currencyCode}
              onChange={(e) => {
                form.setValue('currencyCode', e.target.value, { shouldValidate: true });
              }}
            />
          </FormField>
          <PurchaseOrderLinesEditor
            lines={lines}
            onChange={(next) => {
              form.setValue('lines', next, { shouldValidate: true });
            }}
            fieldMessage={lineMessage}
            lineError={(index) => aslError(mutation.error, lines[index])}
          />
          {order !== null && (
            <ReasonField
              id="po-reason"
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

function fromView(line: PurchaseOrderDetailView['lines'][number]): PurchaseOrderLineForm {
  return {
    itemId: formatInteger(line.itemId),
    qty: line.qty,
    unitId: formatInteger(line.unitId),
    unitPrice: line.unitPrice ?? '',
    receivedQty: line.receivedQty,
  };
}

function toInputs(lines: PurchaseOrderLineForm[]): PurchaseOrderLineInput[] | null {
  const out: PurchaseOrderLineInput[] = [];
  for (const line of lines) {
    const itemId = parseIntegerText(line.itemId);
    const unitId = parseIntegerText(line.unitId);
    if (itemId === null || unitId === null) return null;
    out.push({
      itemId,
      qty: line.qty.trim(),
      unitId,
      unitPrice: emptyToNull(line.unitPrice),
    });
  }
  return out;
}

function aslError(error: unknown, line: PurchaseOrderLineForm | undefined): string | undefined {
  if (line === undefined || !isApiError(error) || error.code !== ASL_CODE) return undefined;
  const param = error.problem.params['itemId'];
  const itemId = parseIntegerText(line.itemId);
  if (itemId === null) return undefined;
  const matches =
    typeof param === 'number'
      ? param === itemId
      : typeof param === 'string'
        ? parseIntegerText(param) === itemId
        : false;
  return matches ? problemMessage(error) : undefined;
}
