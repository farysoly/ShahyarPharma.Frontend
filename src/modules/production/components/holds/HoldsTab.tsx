import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { Can, StatusBadge, useCan } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { EmptyState, useGridLoading } from '../../../../shared/list';
import { StatusChip } from '../../../../shared/ui';
import { useHolds, type HoldView, type IntegrityView } from '../../api';
import { PRODUCTION_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { PlaceHoldDialog } from './PlaceHoldDialog';
import { ReleaseHoldDialog } from './ReleaseHoldDialog';

export function HoldsTab({
  batchId,
  integrity,
  isStarted,
}: {
  readonly batchId: number;
  readonly integrity: IntegrityView | null;
  readonly isStarted: boolean;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const canManage = useCan(PRODUCTION_PERMISSIONS.holdManage);
  const holds = useHolds(batchId);
  const gridLoading = useGridLoading(holds);
  const [placing, setPlacing] = useState(false);
  const [release, setRelease] = useState<HoldView | null>(null);
  const rows = holds.data ?? [];
  const active = rows.find((h) => h.isActive) ?? null;
  const columns = useMemo(
    () => [
      {
        field: 'reasonCode' as const,
        headerName: t('production.holds.reason'),
        valueFormatter: (p: { data?: HoldView | undefined }) =>
          p.data === undefined ? '' : label('lookup', p.data.reasonCode),
      },
      { field: 'note' as const, headerName: t('production.holds.note') },
      {
        field: 'previousBatchStatusCode' as const,
        headerName: t('production.holds.previousStatus'),
        cellRenderer: (p: { data?: HoldView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.previousBatchStatusCode} />,
      },
      {
        field: 'heldAtUtc' as const,
        headerName: t('production.holds.heldAt'),
        valueFormatter: (p: { data?: HoldView | undefined }) => formatJalaliDateTime(p.data?.heldAtUtc),
      },
      {
        field: 'releasedAtUtc' as const,
        headerName: t('production.holds.releasedAt'),
        valueFormatter: (p: { data?: HoldView | undefined }) => formatJalaliDateTime(p.data?.releasedAtUtc),
      },
      {
        field: 'isActive' as const,
        headerName: t('production.holds.active'),
        cellRenderer: (p: { data?: HoldView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [label, t],
  );
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {holds.isError && <Alert variant="destructive">{problemMessage(holds.error)}</Alert>}
      {!isStarted ? (
        <p className="text-sm text-muted-foreground">{t('production.records.startRequired')}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Can permission={PRODUCTION_PERMISSIONS.holdManage}>
            <Button
              type="button"
              onClick={() => {
                setPlacing(true);
              }}
            >
              {t('production.holds.place')}
            </Button>
          </Can>
          <Can permission={PRODUCTION_PERMISSIONS.holdManage}>
            <Button
              type="button"
              variant="outline"
              disabled={active === null}
              onClick={() => {
                setRelease(active);
              }}
            >
              {t('production.holds.release')}
            </Button>
          </Can>
        </div>
      )}
      {!holds.isFetching && rows.length === 0 ? (
        <EmptyState
          compact
          icon="factory"
          text={t('production.holds.empty')}
          {...(canManage && isStarted
            ? {
                cta: t('production.holds.place'),
                onCta: () => {
                  setPlacing(true);
                },
              }
            : {})}
        />
      ) : (
        <DataGrid<HoldView>
          columns={columns}
          rows={rows}
          total={rows.length}
          query={staticGrid(rows.length)}
          onQueryChange={() => undefined}
          rowId={(r) => String(r.id)}
          loading={gridLoading}
        />
      )}
      <PlaceHoldDialog
        open={placing}
        onOpenChange={setPlacing}
        batchId={batchId}
        integrity={integrity}
        isStarted={isStarted}
      />
      <ReleaseHoldDialog
        open={release !== null}
        onOpenChange={(open) => {
          if (!open) setRelease(null);
        }}
        hold={release}
        integrity={integrity}
        isStarted={isStarted}
      />
    </section>
  );
}
