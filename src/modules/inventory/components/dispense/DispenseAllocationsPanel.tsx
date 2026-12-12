import { Can, useCan } from '@shahyar/gmp';
import { Badge, Button } from '@shahyar/ui';
import { useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import { formatQtyWithUnit, qtySubtract } from '../../../../shared/qty';
import type { DispenseRecordView, MaterialRequestView } from '../../api';
import { INVENTORY_PERMISSIONS } from '../../permissions';
import { DispenseFormDialog } from './DispenseFormDialog';
import { DispenseItemCaption } from './DispenseItemCaption';
import { DispensingLabelPrintButton } from './DispensingLabelPrintButton';
import { SurplusReturnDialog } from './SurplusReturnDialog';
import { VerifyDispenseDialog } from './VerifyDispenseDialog';

export function DispenseAllocationsPanel({
  request,
  records,
  weighingEnabled,
}: {
  readonly request: MaterialRequestView;
  readonly records: readonly DispenseRecordView[];
  readonly weighingEnabled: boolean;
}) {
  const { t } = useTranslation();
  const { itemTitle, itemCode } = useEntityLabels({ itemIds: request.lines.map((line) => line.itemId) });
  const { nameById } = useUnitName();
  const canVerify = useCan(INVENTORY_PERMISSIONS.dispenseVerify);
  const [authorAlloc, setAuthorAlloc] = useState<{
    id: number;
    lotId: number;
    containerId: number | null;
    itemName: string;
    itemCode: string | null;
    unitName: string;
    requiredQty: string;
    remainingQty: string;
  } | null>(null);
  const [verifyRecord, setVerifyRecord] = useState<DispenseRecordView | null>(null);
  const [surplusRecord, setSurplusRecord] = useState<DispenseRecordView | null>(null);
  const rows = request.lines.flatMap((line) =>
    line.allocations.map((alloc) => ({
      line,
      alloc,
      record: pickRecord(records, alloc.id),
    })),
  );
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {rows.map(({ line, alloc, record }) => (
        <div key={alloc.id} className="grid gap-2 rounded-md border border-border p-3 text-sm">
          <div
            className={
              record === undefined
                ? 'flex flex-wrap items-center gap-2'
                : 'flex cursor-pointer flex-wrap items-center gap-2'
            }
            {...(record === undefined
              ? {}
              : {
                  role: 'button' as const,
                  tabIndex: 0,
                  onClick: () => {
                    setVerifyRecord(record);
                  },
                  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
                    if (event.key !== 'Enter' && event.key !== ' ') return;
                    event.preventDefault();
                    setVerifyRecord(record);
                  },
                })}
          >
            <DispenseItemCaption
              name={itemTitle(line.itemId) ?? itemCode(line.itemId) ?? '—'}
              code={itemTitle(line.itemId) === null ? null : itemCode(line.itemId)}
            />
            <span>
              {t('inventory.allocation.lot')}:{' '}
              <span dir="ltr" className="font-mono">
                {alloc.lotNumber}
              </span>
            </span>
            <span>
              {t('inventory.allocation.requiredQty')}:{' '}
              {formatQtyWithUnit(line.requiredQty, unitOf(alloc.unitNameFa, nameById(line.unitId)))}
            </span>
            <span>
              {t('inventory.dispense.targetQty')}:{' '}
              {formatQtyWithUnit(alloc.targetQty, unitOf(alloc.unitNameFa, nameById(line.unitId)))}
            </span>
            <span>
              {t('inventory.dispense.remaining')}:{' '}
              {formatQtyWithUnit(
                remainingOf(alloc.targetQty, record),
                unitOf(alloc.unitNameFa, nameById(line.unitId)),
              )}
            </span>
            {recordStatus(t, record)}
            {record !== undefined && (
              <>
                <span>
                  {t('inventory.dispense.gross')}:{' '}
                  {formatQtyWithUnit(record.gross, unitOf(alloc.unitNameFa, nameById(record.unitId)))}
                </span>
                <span>
                  {t('inventory.dispense.net')}:{' '}
                  {formatQtyWithUnit(record.net, unitOf(alloc.unitNameFa, nameById(record.unitId)))}
                </span>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <DispensingLabelPrintButton allocationId={alloc.id} />
            {record?.rejectedAtUtc !== null && (
              <Can permission={INVENTORY_PERMISSIONS.dispensePerform}>
                <Button
                  size="sm"
                  disabled={!weighingEnabled}
                  onClick={() => {
                    const unit = unitOf(alloc.unitNameFa, nameById(line.unitId));
                    const title = itemTitle(line.itemId);
                    setAuthorAlloc({
                      id: alloc.id,
                      lotId: alloc.lotId,
                      containerId: alloc.containerId,
                      itemName: title ?? itemCode(line.itemId) ?? '—',
                      itemCode: title === null ? null : itemCode(line.itemId),
                      unitName: unit,
                      requiredQty: line.requiredQty,
                      remainingQty: remainingOf(alloc.targetQty, record),
                    });
                  }}
                >
                  {t('inventory.dispense.perform')}
                </Button>
              </Can>
            )}
            {record?.verifiedAtUtc === null && record.rejectedAtUtc === null && (
              <Can permission={INVENTORY_PERMISSIONS.dispenseVerify}>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setVerifyRecord(record);
                  }}
                >
                  {t('inventory.dispense.verify')}
                </Button>
              </Can>
            )}
            {record !== undefined && record.verifiedAtUtc !== null && record.rejectedAtUtc === null && (
              <Can permission={INVENTORY_PERMISSIONS.dispensePerform}>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSurplusRecord(record);
                  }}
                >
                  {t('inventory.dispense.surplusReturn')}
                </Button>
              </Can>
            )}
          </div>
        </div>
      ))}
      {authorAlloc !== null && (
        <DispenseFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setAuthorAlloc(null);
          }}
          allocationId={authorAlloc.id}
          lotId={authorAlloc.lotId}
          containerId={authorAlloc.containerId}
          itemName={authorAlloc.itemName}
          itemCode={authorAlloc.itemCode}
          unitName={authorAlloc.unitName}
          requiredQty={authorAlloc.requiredQty}
          remainingQty={authorAlloc.remainingQty}
        />
      )}
      {verifyRecord !== null && (
        <VerifyDispenseDialog
          open
          onOpenChange={(open) => {
            if (!open) setVerifyRecord(null);
          }}
          record={verifyRecord}
          readOnly={!canVerify || verifyRecord.verifiedAtUtc !== null || verifyRecord.rejectedAtUtc !== null}
        />
      )}
      {surplusRecord !== null && (
        <SurplusReturnDialog
          open
          onOpenChange={(open) => {
            if (!open) setSurplusRecord(null);
          }}
          record={surplusRecord}
        />
      )}
    </section>
  );
}

function unitOf(nameFa: string | null | undefined, fallback: string): string {
  const named = nameFa?.trim() ?? '';
  return named === '' ? fallback : named;
}

function remainingOf(targetQty: string, record: DispenseRecordView | undefined): string {
  if (record?.rejectedAtUtc !== null) return targetQty;
  return qtySubtract(targetQty, record.net);
}

function pickRecord(records: readonly DispenseRecordView[], allocationId: number) {
  const matches = records.filter((r) => r.allocationId === allocationId);
  const open = matches.filter((r) => r.rejectedAtUtc === null);
  if (open.length > 0) {
    return open[open.length - 1];
  }
  return matches.length > 0 ? matches[matches.length - 1] : undefined;
}

function recordStatus(t: (k: string) => string, record: DispenseRecordView | undefined) {
  if (record === undefined) {
    return <Badge variant="outline">{t('inventory.dispense.status')}</Badge>;
  }
  if (record.rejectedAtUtc !== null) {
    return <Badge variant="warning">{t('inventory.dispense.rejected')}</Badge>;
  }
  if (record.verifiedAtUtc === null) {
    return <Badge variant="warning">{t('inventory.dispense.recorded')}</Badge>;
  }
  return <Badge variant="success">{t('inventory.dispense.verified')}</Badge>;
}
