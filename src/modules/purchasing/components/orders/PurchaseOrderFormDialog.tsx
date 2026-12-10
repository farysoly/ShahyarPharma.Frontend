import { zodResolver } from '@hookform/resolvers/zod';
import { isApiError, problemMessage } from '@shahyar/api';
import { FormErrorAlert, JalaliDateField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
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
import { CurrencySelect, SupplierPicker } from '../../../../shared/pickers';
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
      supplierId: order === null ? '' : toIdValue(order.supplierId),
      expectedDate: order?.expectedDate ?? '',
      currencyCode: order?.currencyCode ?? 'IRR',
      lines: order === null ? [emptyPurchaseOrderLine()] : order.lines.map(fromView),
      changeReason: SYSTEM_AUDIT_REASON,
    },
  });
  const supplierId = useWatch({ control: form.control, name: 'supplierId' });
  const expectedDate = useWatch({ control: form.control, name: 'expectedDate' });
  const currencyCode = useWatch({ control: form.control, name: 'currencyCode' });
  const lines = useWatch({ control: form.control, name: 'lines' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof PurchaseOrderForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const lineMessage = (
    index: number,
    name: keyof PurchaseOrderLineForm,
    label: string,
    kind: 'enter' | 'select' = 'enter',
  ) => labelledFieldError(form.formState, `lines.${String(index)}.${name}`, label, t, kind);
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
          <SupplierPicker
            id="po-supplier"
            label={t('purchasing.orders.supplier')}
            required
            value={supplierId}
            onChange={(v) => {
              form.setValue('supplierId', v, setValueValidateOpts(form.formState, 'supplierId'));
            }}
            error={fieldMessage('supplierId', t('purchasing.orders.supplier'), 'select')}
          />
          <JalaliDateField
            id="po-expected"
            label={t('purchasing.orders.expectedDate')}
            value={expectedDate}
            onChange={(v) => {
              form.setValue('expectedDate', v, setValueValidateOpts(form.formState, 'expectedDate'));
            }}
            error={fieldMessage('expectedDate', t('purchasing.orders.expectedDate'), 'select')}
          />
          <CurrencySelect
            id="po-currency"
            label={t('purchasing.order.currency')}
            value={currencyCode}
            onChange={(v) => {
              form.setValue('currencyCode', v, setValueValidateOpts(form.formState, 'currencyCode'));
            }}
            error={fieldMessage('currencyCode', t('purchasing.order.currency'), 'select')}
          />
          <PurchaseOrderLinesEditor
            lines={lines}
            onChange={(next) => {
              form.setValue('lines', next, setValueValidateOpts(form.formState, 'lines'));
            }}
            fieldMessage={lineMessage}
            lineError={(index) => aslError(mutation.error, lines[index])}
          />
          {order !== null && (
            <ChangeReasonField
              id="po-reason"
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

function fromView(line: PurchaseOrderDetailView['lines'][number]): PurchaseOrderLineForm {
  return {
    itemId: toIdValue(line.itemId),
    qty: line.qty,
    unitId: toIdValue(line.unitId),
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
