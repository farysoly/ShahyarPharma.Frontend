import { problemMessage } from '@shahyar/api';
import { FormField, IntegerField, JalaliDateField } from '@shahyar/form-fields';
import { formatDecimal, formatInteger, parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateOrderFromRequisition, type PurchaseRequisitionDetailView } from '../../api';
import { emptyToNull } from '../../formText';

export function CreateOrderFromRequisitionDialog({
  open,
  onOpenChange,
  requisition,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly requisition: PurchaseRequisitionDetailView;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateOrderFromRequisition();
  const [supplierId, setSupplierId] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [currencyCode, setCurrencyCode] = useState('');
  const [lineIds, setLineIds] = useState<number[]>([]);
  const supplier = parseIntegerText(supplierId);
  const toggle = (id: number) => {
    setLineIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setSupplierId('');
          setExpectedDate('');
          setCurrencyCode('');
          setLineIds([]);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent title={t('purchasing.fromRequisition.title')} closeLabel={t('app.close')}>
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (supplier === null) return;
            create.mutate(
              {
                id: requisition.id,
                body: {
                  supplierId: supplier,
                  requisitionLineIds: lineIds,
                  expectedDate: emptyToNull(expectedDate),
                  currencyCode: emptyToNull(currencyCode),
                },
              },
              {
                onSuccess: (id) => {
                  onOpenChange(false);
                  void navigate({ to: '/purchasing/orders', search: { id: String(id) } } as never);
                },
              },
            );
          }}
        >
          <IntegerField
            id="from-pr-supplier"
            label={t('purchasing.orders.supplier')}
            required
            value={supplierId}
            onChange={setSupplierId}
          />
          <JalaliDateField
            id="from-pr-expected"
            label={t('purchasing.orders.expectedDate')}
            value={expectedDate}
            onChange={setExpectedDate}
          />
          <FormField id="from-pr-currency" label={t('purchasing.order.currency')}>
            <Input
              id="from-pr-currency"
              dir="ltr"
              className="font-mono"
              maxLength={3}
              value={currencyCode}
              onChange={(e) => {
                setCurrencyCode(e.target.value);
              }}
            />
          </FormField>
          <div className="grid gap-2">
            <p className="text-sm font-semibold">{t('purchasing.fromRequisition.selectLines')}</p>
            {requisition.lines.map((line) => (
              <label key={line.id} className="flex items-center gap-2 text-sm">
                <Input
                  type="checkbox"
                  className="size-4"
                  checked={lineIds.includes(line.id)}
                  onChange={() => {
                    toggle(line.id);
                  }}
                />
                <span dir="ltr" className="font-mono">
                  {formatInteger(line.itemId)} · {formatDecimal(line.qty)}
                </span>
              </label>
            ))}
          </div>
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
            <Button type="submit" disabled={create.isPending || supplier === null}>
              {t('purchasing.orders.create')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
