import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import { useBatchSizes, useDeactivateBatchSize, type AllowedBatchSizeView } from '../../api';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { ReasonDialog } from '../ReasonDialog';
import { BatchSizeFormDialog } from './BatchSizeFormDialog';
import { useBatchSizeGridColumns } from './batchSizeGridColumns';

export function BatchSizesSection({
  productId,
  productRowVersion,
}: {
  readonly productId: number;
  readonly productRowVersion: string;
}) {
  const { t } = useTranslation();
  const canAdd = useCan(MASTER_DATA_PERMISSIONS.productManage);
  const sizes = useBatchSizes(productId);
  const rows = sizes.data ?? [];
  const columns = useBatchSizeGridColumns(t);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<AllowedBatchSizeView | null>(null);
  const [deactivating, setDeactivating] = useState<AllowedBatchSizeView | null>(null);
  const deactivate = useDeactivateBatchSize();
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
                setCreating(true);
              }}
            >
              {t('masterData.batchSize.create')}
            </Button>
            {editing !== null && editing.isActive && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDeactivating(editing);
                }}
              >
                {t('masterData.batchSize.deactivate')}
              </Button>
            )}
          </div>
        </Can>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card">
        {!sizes.isFetching && rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              compact
              icon="layers"
              text={t('masterData.batchSize.empty')}
              {...(canAdd
                ? {
                    cta: t('masterData.batchSize.create'),
                    onCta: () => {
                      setCreating(true);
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
            rowId={(r) => String(r.id)}
            loading={sizes.isFetching}
            onRowClicked={(r) => {
              setEditing(r);
            }}
          />
        )}
      </div>
      <BatchSizeFormDialog
        open={creating}
        onOpenChange={setCreating}
        productId={productId}
        parentRowVersion={productRowVersion}
        batchSize={null}
      />
      {editing !== null && (
        <BatchSizeFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          productId={productId}
          parentRowVersion={productRowVersion}
          batchSize={editing}
        />
      )}
      <ReasonDialog
        open={deactivating !== null}
        onOpenChange={(open) => {
          if (!open) setDeactivating(null);
        }}
        title={t('masterData.batchSize.deactivate')}
        pending={deactivate.isPending}
        error={deactivate.error}
        onConfirm={(changeReason) => {
          if (deactivating === null) return;
          deactivate.mutate(
            {
              productId,
              batchSizeId: deactivating.id,
              rowVersion: productRowVersion,
              body: { changeReason },
            },
            {
              onSuccess: () => {
                setDeactivating(null);
                setEditing(null);
              },
            },
          );
        }}
      />
    </section>
  );
}
