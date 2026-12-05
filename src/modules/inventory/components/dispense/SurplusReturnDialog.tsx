import { problemMessage } from '@shahyar/api';
import { DecimalField, ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePrintDispenseReturnLabel, useReturnDispenseSurplus, type DispenseRecordView } from '../../api';

export function SurplusReturnDialog({
  open,
  onOpenChange,
  record,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly record: DispenseRecordView;
}) {
  const { t } = useTranslation();
  const ret = useReturnDispenseSurplus();
  const print = usePrintDispenseReturnLabel();
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState('');
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('inventory.dispense.surplusReturn')} closeLabel={t('app.close')}>
        {ret.isError && <Alert variant="destructive">{problemMessage(ret.error)}</Alert>}
        {print.isError && <Alert variant="destructive">{problemMessage(print.error)}</Alert>}
        <DecimalField
          id="surplus-qty"
          label={t('inventory.dispense.surplusQty')}
          kind="quantity"
          required
          value={qty}
          onChange={setQty}
        />
        <ReasonField id="surplus-reason" value={reason} onChange={setReason} required />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={print.isPending}
            onClick={() => {
              print.mutate(record.id);
            }}
          >
            {t('inventory.dispense.printReturnLabel')}
          </Button>
          <Button
            type="button"
            disabled={ret.isPending || qty.trim() === '' || reason.trim().length < 5}
            onClick={() => {
              void ret
                .mutateAsync({
                  id: record.id,
                  rowVersion: record.rowVersion,
                  qty: qty.trim(),
                  changeReason: reason.trim(),
                })
                .then(() => {
                  onOpenChange(false);
                });
            }}
          >
            {t('inventory.dispense.surplusReturn')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
