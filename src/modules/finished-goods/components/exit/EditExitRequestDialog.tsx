import { problemMessage } from '@shahyar/api';
import { DecimalField, FormField, JalaliDateField, ReasonField } from '@shahyar/form-fields';
import { formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Textarea } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CustomerPicker, ProductPicker, UnitIdSelect } from '../../../../shared/pickers';
import { useUpdateExitRequest, type ExitRequestDetail, type ExitRequestLineInput } from '../../api';
import { emptyToNull, requiredInteger } from '../../formText';

interface LineDraft {
  productId: string;
  qty: string;
  unitId: string;
}

export function EditExitRequestDialog({
  open,
  onOpenChange,
  request,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly request: ExitRequestDetail;
}) {
  const { t } = useTranslation();
  const update = useUpdateExitRequest();
  const [customerId, setCustomerId] = useState(formatInteger(request.customerId));
  const [requestedDate, setRequestedDate] = useState(request.requestedDate);
  const [note, setNote] = useState(request.note ?? '');
  const [changeReason, setChangeReason] = useState('');
  const [lines, setLines] = useState<LineDraft[]>(
    request.lines.map((line) => ({
      productId: formatInteger(line.productId),
      qty: line.qty,
      unitId: line.unitId === null ? '' : formatInteger(line.unitId),
    })),
  );
  const toInputs = (): ExitRequestLineInput[] =>
    lines.map((line, index) => ({
      lineNo: index + 1,
      productId: requiredInteger(line.productId),
      qty: line.qty.trim(),
      unitId: line.unitId.trim() === '' ? null : requiredInteger(line.unitId),
    }));
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('fg.exitRequests.edit')} closeLabel={t('app.close')}>
        {update.isError && <Alert variant="destructive">{problemMessage(update.error)}</Alert>}
        <CustomerPicker
          id="er-edit-customer"
          label={t('fg.exitRequests.customer')}
          required
          value={customerId}
          onChange={setCustomerId}
        />
        <JalaliDateField
          id="er-edit-date"
          label={t('fg.exitRequests.requestedDate')}
          value={requestedDate}
          onChange={setRequestedDate}
        />
        <FormField id="er-edit-note" label={t('fg.exitRequests.note')}>
          <Textarea
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
            }}
          />
        </FormField>
        {lines.map((line, index) => (
          <div key={formatInteger(index)} className="grid gap-2 rounded border p-3">
            <ProductPicker
              id={`er-edit-product-${formatInteger(index)}`}
              label={t('fg.exitRequests.product')}
              required
              value={line.productId}
              onChange={(productId) => {
                setLines((rows) => rows.map((row, i) => (i === index ? { ...row, productId } : row)));
              }}
            />
            <DecimalField
              id={`er-edit-qty-${formatInteger(index)}`}
              label={t('fg.exitRequests.qtyPackages')}
              kind="quantity"
              required
              value={line.qty}
              onChange={(qty) => {
                setLines((rows) => rows.map((row, i) => (i === index ? { ...row, qty } : row)));
              }}
            />
            <UnitIdSelect
              id={`er-edit-unit-${formatInteger(index)}`}
              label={t('fg.exitRequests.unit')}
              autoSelect={false}
              value={line.unitId}
              onChange={(unitId) => {
                setLines((rows) => rows.map((row, i) => (i === index ? { ...row, unitId } : row)));
              }}
            />
          </div>
        ))}
        <ReasonField id="er-edit-reason" value={changeReason} onChange={setChangeReason} required />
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
          <Button
            type="button"
            disabled={update.isPending || changeReason.trim().length < 5}
            onClick={() => {
              update.mutate(
                {
                  id: request.id,
                  rowVersion: request.rowVersion,
                  body: {
                    customerId: requiredInteger(customerId),
                    requestedDate,
                    note: emptyToNull(note),
                    lines: toInputs(),
                    changeReason: changeReason.trim(),
                  },
                },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                  },
                },
              );
            }}
          >
            {t('app.save')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
