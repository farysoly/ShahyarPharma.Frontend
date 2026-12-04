import { DataGrid } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useBatchSizes, type AllowedBatchSizeView } from '../../api';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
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
  const sizes = useBatchSizes(productId);
  const rows = sizes.data ?? [];
  const columns = useBatchSizeGridColumns(t);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<AllowedBatchSizeView | null>(null);
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('masterData.batchSize.title')}</h3>
        <Can permission={MASTER_DATA_PERMISSIONS.productManage}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCreating(true);
            }}
          >
            {t('masterData.batchSize.create')}
          </Button>
        </Can>
      </div>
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
    </section>
  );
}
