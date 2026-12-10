import { problemMessage } from '@shahyar/api';
import { DecimalField, FormField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { resolveChangeReason } from '../../../../shared/form';
import { useStartProductionBatch } from '../../api';
import { emptyToNull } from '../../formText';

export function StartProductionBatchDialog({
  open,
  onOpenChange,
  batchId,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <StartProductionBatchInner onOpenChange={onOpenChange} batchId={batchId} /> : null}
    </Dialog>
  );
}

function StartProductionBatchInner({
  onOpenChange,
  batchId,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
}) {
  const { t } = useTranslation();
  const start = useStartProductionBatch();
  const [lineCode, setLineCode] = useState('');
  const [actualBatchSize, setActualBatchSize] = useState('');
  const [unitId, setUnitId] = useState('');
  return (
    <DialogContent title={t('production.batches.start')} closeLabel={t('app.close')}>
      {start.isError && <Alert variant="destructive">{problemMessage(start.error)}</Alert>}
      <LookupSelect
        id="prd-start-line"
        label={t('production.batches.line')}
        typeCode="lines"
        value={lineCode}
        onChange={setLineCode}
      />
      <DecimalField
        id="prd-start-size"
        label={t('production.batches.actualSize')}
        kind="quantity"
        value={actualBatchSize}
        onChange={setActualBatchSize}
      />
      <FormField id="prd-start-unit" label={t('production.batches.unit')}>
        <Input
          className="font-mono"
          dir="ltr"
          value={unitId}
          onChange={(e) => {
            setUnitId(e.target.value);
          }}
        />
      </FormField>
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => {
            onOpenChange(false);
          }}
          disabled={start.isPending}
        >
          {t('app.cancel')}
        </Button>
        <Button
          disabled={start.isPending}
          onClick={() => {
            start.mutate(
              {
                id: batchId,
                body: {
                  lineCode: emptyToNull(lineCode),
                  actualBatchSize: emptyToNull(actualBatchSize),
                  actualBatchSizeUnitId: parseIntegerText(unitId),
                  changeReason: resolveChangeReason(''),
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
          {t('production.batches.start')}
        </Button>
      </div>
    </DialogContent>
  );
}
