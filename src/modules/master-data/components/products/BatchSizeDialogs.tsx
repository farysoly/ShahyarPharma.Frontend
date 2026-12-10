import { useTranslation } from 'react-i18next';

import { useDeactivateBatchSize } from '../../api';
import { ReasonDialog } from '../ReasonDialog';
import { BatchSizeFormDialog } from './BatchSizeFormDialog';
import type { BatchSizesOverlay } from './useBatchSizesOverlay';

export function BatchSizeDialogs({
  productId,
  productRowVersion,
  overlay,
}: {
  readonly productId: number;
  readonly productRowVersion: string;
  readonly overlay: BatchSizesOverlay;
}) {
  const { t } = useTranslation();
  const deactivate = useDeactivateBatchSize();
  return (
    <>
      <BatchSizeFormDialog
        open={overlay.creating}
        onOpenChange={overlay.setCreating}
        productId={productId}
        parentRowVersion={productRowVersion}
        batchSize={null}
      />
      {overlay.editing !== null && (
        <BatchSizeFormDialog
          open
          onOpenChange={(open) => {
            if (!open) overlay.setEditing(null);
          }}
          productId={productId}
          parentRowVersion={productRowVersion}
          batchSize={overlay.editing}
        />
      )}
      <ReasonDialog
        open={overlay.deactivating !== null}
        onOpenChange={(open) => {
          if (!open) overlay.setDeactivating(null);
        }}
        title={t('masterData.batchSize.deactivate')}
        pending={deactivate.isPending}
        error={deactivate.error}
        onConfirm={(changeReason) => {
          if (overlay.deactivating === null) return;
          deactivate.mutate(
            {
              productId,
              batchSizeId: overlay.deactivating.id,
              rowVersion: productRowVersion,
              body: { changeReason },
            },
            {
              onSuccess: () => {
                overlay.setDeactivating(null);
                overlay.setEditing(null);
              },
            },
          );
        }}
      />
    </>
  );
}
