import { formatDecimal, formatInteger } from '@shahyar/lib';
import { Can } from '@shahyar/gmp';
import { Badge, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { DispenseRecordView, MaterialRequestView } from '../../api';
import { INVENTORY_PERMISSIONS } from '../../permissions';
import { DispenseFormDialog } from './DispenseFormDialog';
import { VerifyDispenseDialog } from './VerifyDispenseDialog';

export function DispenseAllocationsPanel({
  request,
  records,
}: {
  readonly request: MaterialRequestView;
  readonly records: readonly DispenseRecordView[];
}) {
  const { t } = useTranslation();
  const [authorAlloc, setAuthorAlloc] = useState<{ id: number; containerId: number | null } | null>(null);
  const [verifyRecord, setVerifyRecord] = useState<DispenseRecordView | null>(null);
  const rows = request.lines.flatMap((line) =>
    line.allocations.map((alloc) => ({
      line,
      alloc,
      record: records.find((r) => r.allocationId === alloc.id),
    })),
  );
  return (
    <section className="grid gap-3">
      {rows.map(({ line, alloc, record }) => (
        <div key={alloc.id} className="grid gap-2 rounded-md border border-border p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span dir="ltr" className="font-mono">
              {formatInteger(line.itemId)}
            </span>
            <span>
              {t('inventory.allocation.lot')}:{' '}
              <span dir="ltr" className="font-mono">
                {formatInteger(alloc.lotId)}
              </span>
            </span>
            <span>
              {t('inventory.allocation.qty')}: {formatDecimal(alloc.qty)}
            </span>
            <span>
              {t('inventory.dispense.targetQty')}: {formatDecimal(alloc.targetQty)}
            </span>
            {record === undefined ? (
              <Badge variant="outline">{t('inventory.dispense.status')}</Badge>
            ) : record.verifiedAtUtc === null ? (
              <Badge variant="warning">{t('inventory.dispense.recorded')}</Badge>
            ) : (
              <Badge variant="success">{t('inventory.dispense.verified')}</Badge>
            )}
            {record !== undefined && (
              <span>
                {t('inventory.dispense.net')}: {formatDecimal(record.net)}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {record === undefined && (
              <Can permission={INVENTORY_PERMISSIONS.dispensePerform}>
                <Button
                  size="sm"
                  onClick={() => {
                    setAuthorAlloc({ id: alloc.id, containerId: alloc.containerId });
                  }}
                >
                  {t('inventory.dispense.perform')}
                </Button>
              </Can>
            )}
            {record?.verifiedAtUtc === null && (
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
          containerId={authorAlloc.containerId}
        />
      )}
      {verifyRecord !== null && (
        <VerifyDispenseDialog
          open
          onOpenChange={(open) => {
            if (!open) setVerifyRecord(null);
          }}
          record={verifyRecord}
        />
      )}
    </section>
  );
}
