import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { EmptyState, useGridLoading } from '../../../../shared/list';
import { useBatchSizes, type AllowedBatchSizeView } from '../../api';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { useBatchSizeGridColumns } from './batchSizeGridColumns';
import type { BatchSizesOverlay } from './useBatchSizesOverlay';

export function BatchSizesSection({
  productId,
  overlay,
}: {
  readonly productId: number;
  readonly overlay: BatchSizesOverlay;
}) {
  const { t } = useTranslation();
  const canAdd = useCan(MASTER_DATA_PERMISSIONS.productManage);
  const sizes = useBatchSizes(productId);
  const rows = sizes.data ?? [];
  const columns = useBatchSizeGridColumns(t);
  const gridLoading = useGridLoading(sizes);
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-muted-foreground">{t('masterData.batchSize.title')}</h3>
        <Can permission={MASTER_DATA_PERMISSIONS.productManage}>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                overlay.setCreating(true);
              }}
            >
              {t('masterData.batchSize.create')}
            </Button>
            {overlay.editing !== null && overlay.editing.isActive && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  overlay.setDeactivating(overlay.editing);
                }}
              >
                {t('masterData.batchSize.deactivate')}
              </Button>
            )}
          </div>
        </Can>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card">
        {sizes.isError ? (
          <div className="p-4">
            <Alert variant="destructive">{problemMessage(sizes.error)}</Alert>
          </div>
        ) : !sizes.isFetching && rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              compact
              icon="layers"
              text={t('masterData.batchSize.empty')}
              {...(canAdd
                ? {
                    cta: t('masterData.batchSize.create'),
                    onCta: () => {
                      overlay.setCreating(true);
                    },
                  }
                : {})}
            />
          </div>
        ) : (
          <DataGrid<AllowedBatchSizeView>
            columns={columns}
            rows={rows}
            total={rows.length}
            query={staticGrid(rows.length)}
            onQueryChange={() => undefined}
            rowId={(r) => toIdValue(r.id)}
            loading={gridLoading}
            onRowClicked={(r) => {
              overlay.setEditing(r);
            }}
          />
        )}
      </div>
    </section>
  );
}
