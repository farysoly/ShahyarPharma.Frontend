import { problemMessage } from '@shahyar/api';
import { DecimalField, FormField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyValue } from '../../../../shared/detail';
import { resolveChangeReason } from '../../../../shared/form';
import { useUnitName } from '../../../../shared/pickers';
import { formatQtyWithUnit } from '../../../../shared/qty';
import { useStartProductionBatch } from '../../api';
import { emptyToNull } from '../../formText';

export function StartProductionBatchDialog({
  open,
  onOpenChange,
  batchId,
  batchSizeQuantity,
  batchSizeUnitId,
  batchSizeUnitNameFa,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
  readonly batchSizeQuantity: string | null;
  readonly batchSizeUnitId: number | null;
  readonly batchSizeUnitNameFa: string | null | undefined;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <StartProductionBatchInner
          onOpenChange={onOpenChange}
          batchId={batchId}
          batchSizeQuantity={batchSizeQuantity}
          batchSizeUnitId={batchSizeUnitId}
          batchSizeUnitNameFa={batchSizeUnitNameFa}
        />
      ) : null}
    </Dialog>
  );
}

function StartProductionBatchInner({
  onOpenChange,
  batchId,
  batchSizeQuantity,
  batchSizeUnitId,
  batchSizeUnitNameFa,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
  readonly batchSizeQuantity: string | null;
  readonly batchSizeUnitId: number | null;
  readonly batchSizeUnitNameFa: string | null | undefined;
}) {
  const { t } = useTranslation();
  const { nameById } = useUnitName();
  const start = useStartProductionBatch();
  const [lineCode, setLineCode] = useState('');
  const [actualBatchSize, setActualBatchSize] = useState('');
  const unitName = unitNameOf(batchSizeUnitNameFa, batchSizeUnitId, nameById);
  const planned = batchSizeQuantity?.trim() ?? '';
  const sizeLabel =
    unitName === ''
      ? t('production.batches.actualSize')
      : `${t('production.batches.actualSize')} (${unitName})`;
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
      {planned === '' ? null : (
        <p className="text-sm text-muted-foreground">
          {t('production.batches.plannedSize')}: {formatQtyWithUnit(planned, unitName)}
        </p>
      )}
      <DecimalField
        id="prd-start-size"
        label={sizeLabel}
        kind="quantity"
        value={actualBatchSize}
        onChange={setActualBatchSize}
      />
      <FormField
        id="prd-start-unit"
        label={t('production.batches.unit')}
        hint={t('production.batches.unitFromBom')}
      >
        <p id="prd-start-unit">{unitName === '' ? <EmptyValue /> : unitName}</p>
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
                  actualBatchSizeUnitId: batchSizeUnitId,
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

function unitNameOf(
  nameFa: string | null | undefined,
  unitId: number | null,
  nameById: (id: number) => string,
): string {
  const named = nameFa?.trim() ?? '';
  if (named !== '') return named;
  if (unitId === null) return '';
  return nameById(unitId);
}
