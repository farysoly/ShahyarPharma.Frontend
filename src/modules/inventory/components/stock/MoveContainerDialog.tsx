import { problemMessage } from '@shahyar/api';
import { ReasonField, SelectField } from '@shahyar/form-fields';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useLocations, useLot, useMoveContainer, type StockReportRowView } from '../../api';

export function MoveContainerDialog({
  row,
  onOpenChange,
}: {
  readonly row: StockReportRowView | null;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const move = useMoveContainer();
  const lot = useLot(row?.lotId ?? null);
  const locations = useLocations({ isActive: true, page: 1, pageSize: 100 });
  const [toLocationId, setToLocationId] = useState('');
  const [reason, setReason] = useState('');
  const options = (locations.data?.items ?? []).map((loc) => ({
    value: String(loc.id),
    label: `${loc.code} — ${loc.name}`,
  }));
  return (
    <Dialog
      open={row !== null}
      onOpenChange={(open) => {
        if (!open) {
          setToLocationId('');
          setReason('');
        }
        onOpenChange(open);
      }}
    >
      <DialogContent title={t('inventory.move.title')} closeLabel={t('app.close')}>
        {move.isError && <Alert variant="destructive">{problemMessage(move.error)}</Alert>}
        {row !== null && (
          <dl className="grid gap-2 text-sm">
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt className="text-muted-foreground">{t('inventory.stock.lot')}</dt>
              <dd dir="ltr" className="font-mono">
                {row.lotNumber}
              </dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt className="text-muted-foreground">{t('inventory.stock.container')}</dt>
              <dd dir="ltr" className="font-mono">
                {row.containerNo === null ? '—' : formatInteger(row.containerNo)}
              </dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt className="text-muted-foreground">{t('inventory.move.from')}</dt>
              <dd dir="ltr" className="font-mono">
                {row.locationCode ?? '—'}
              </dd>
            </div>
          </dl>
        )}
        <SelectField
          id="move-to"
          label={t('inventory.move.to')}
          required
          options={options}
          value={toLocationId}
          onChange={setToLocationId}
        />
        <ReasonField id="move-reason" value={reason} onChange={setReason} />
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
            disabled={
              move.isPending ||
              row === null ||
              toLocationId === '' ||
              row.containerId === null ||
              lot.data === undefined
            }
            onClick={() => {
              if (row?.containerId === null || row === null || lot.data === undefined) return;
              const dest = parseIntegerText(toLocationId);
              if (dest === null) return;
              move.mutate(
                {
                  lotId: row.lotId,
                  rowVersion: lot.data.rowVersion,
                  body: {
                    containerId: row.containerId,
                    toLocationId: dest,
                    changeReason: reason.trim() === '' ? null : reason.trim(),
                  },
                },
                {
                  onSuccess: () => {
                    setToLocationId('');
                    setReason('');
                    onOpenChange(false);
                  },
                },
              );
            }}
          >
            {t('inventory.move.submit')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
