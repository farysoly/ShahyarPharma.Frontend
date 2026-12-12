import { problemMessage } from '@shahyar/api';
import { DecimalField, FormField, JalaliDateField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent, Textarea } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { CustomerPicker, ProductPicker, UnitIdSelect } from '../../../../shared/pickers';
import { showSuccessToast } from '../../../../shared/ui';
import { useCreateExitRequest, type ExitRequestLineInput } from '../../api';
import { emptyToNull, requiredInteger, todayIsoDate } from '../../formText';

interface LineDraft {
  productId: string;
  qty: string;
  unitId: string;
  unitLoadFailed: boolean;
}

const emptyLine = (): LineDraft => ({ productId: '', qty: '', unitId: '', unitLoadFailed: false });

export function ExitRequestFormDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onCreated?: () => void;
}) {
  const { t } = useTranslation();
  const create = useCreateExitRequest();
  const [customerId, setCustomerId] = useState('');
  const [requestedDate, setRequestedDate] = useState(todayIsoDate);
  const [note, setNote] = useState('');
  const [lines, setLines] = useState<LineDraft[]>([emptyLine()]);
  const toInputs = (): ExitRequestLineInput[] =>
    lines.map((line, index) => ({
      lineNo: index + 1,
      productId: requiredInteger(line.productId),
      qty: line.qty.trim(),
      unitId: line.unitId.trim() === '' ? null : requiredInteger(line.unitId),
    }));
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('fg.exitRequests.create')} closeLabel={t('app.close')}>
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <CustomerPicker
          id="er-customer"
          label={t('fg.exitRequests.customer')}
          required
          value={customerId}
          onChange={setCustomerId}
        />
        <JalaliDateField
          id="er-date"
          label={t('fg.exitRequests.requestedDate')}
          value={requestedDate}
          onChange={setRequestedDate}
        />
        <FormField id="er-note" label={t('fg.exitRequests.note')}>
          <Textarea
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
            }}
          />
        </FormField>
        {lines.map((line, index) => (
          <div key={toIdValue(index)} className="grid gap-2 rounded border p-3">
            <ProductPicker
              id={`er-product-${toIdValue(index)}`}
              label={t('fg.exitRequests.product')}
              required
              value={line.productId}
              onChange={(productId) => {
                setLines((rows) =>
                  rows.map((row, i) =>
                    i === index ? { ...row, productId, unitId: '', unitLoadFailed: false } : row,
                  ),
                );
              }}
              onItemChosen={(chosen) => {
                setLines((rows) =>
                  rows.map((row, i) =>
                    i === index
                      ? {
                          ...row,
                          productId: chosen.itemId,
                          unitId: chosen.unitId,
                          unitLoadFailed: chosen.baseUnitLoadFailed === true && chosen.unitId === '',
                        }
                      : row,
                  ),
                );
              }}
            />
            <DecimalField
              id={`er-qty-${toIdValue(index)}`}
              label={t('fg.exitRequests.qty')}
              kind="quantity"
              required
              value={line.qty}
              onChange={(qty) => {
                setLines((rows) => rows.map((row, i) => (i === index ? { ...row, qty } : row)));
              }}
            />
            <UnitIdSelect
              id={`er-unit-${toIdValue(index)}`}
              label={t('fg.exitRequests.unit')}
              value={line.unitId}
              onChange={(unitId) => {
                setLines((rows) =>
                  rows.map((row, i) => (i === index ? { ...row, unitId, unitLoadFailed: false } : row)),
                );
              }}
              error={
                line.unitLoadFailed && line.unitId === ''
                  ? t('fg.exitRequests.baseUnitLoadFailed')
                  : undefined
              }
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setLines((rows) => rows.filter((_, i) => i !== index));
              }}
            >
              {t('fg.exitRequests.removeLine')}
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setLines((rows) => [...rows, emptyLine()]);
          }}
        >
          {t('fg.exitRequests.addLine')}
        </Button>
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
            disabled={create.isPending || customerId.trim() === '' || requestedDate.trim() === ''}
            onClick={() => {
              create.mutate(
                {
                  customerId: requiredInteger(customerId),
                  requestedDate,
                  note: emptyToNull(note),
                  lines: toInputs(),
                },
                {
                  onSuccess: () => {
                    showSuccessToast(t('fg.exitRequests.saved'));
                    onOpenChange(false);
                    setLines([emptyLine()]);
                    setNote('');
                    onCreated?.();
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
