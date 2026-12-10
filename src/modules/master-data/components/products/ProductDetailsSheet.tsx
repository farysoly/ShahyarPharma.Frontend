import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer } from '@shahyar/compliance';
import { Can, StatusBadge } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Badge, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { entityLabel } from '../../../../shared/labels';
import { useProduct } from '../../api';
import { MASTER_DATA_PERMISSIONS, PRODUCT_ENTITY } from '../../permissions';
import { BatchSizeDialogs } from './BatchSizeDialogs';
import { BatchSizesSection } from './BatchSizesSection';
import { ProductDetailsFields } from './ProductDetailsFields';
import { ProductFormDialog } from './ProductFormDialog';
import { useBatchSizesOverlay } from './useBatchSizesOverlay';

export function ProductDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useProduct(id);
  const [editing, setEditing] = useState(false);
  const batchOverlay = useBatchSizesOverlay();
  const data = detail.data;
  const blocking = editing || batchOverlay.blocking;
  return (
    <>
      <Dialog
        open={id !== null && !blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
        }}
      >
        <SheetContent
          title={data === undefined ? t('masterData.products.title') : entityLabel(data.name, data.code)}
          closeLabel={t('app.close')}
        >
          {detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {data !== undefined && (
            <div className="grid gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {data.code !== null && data.code !== '' && (
                    <Badge variant="outline">
                      <span className="text-muted-foreground">{t('masterData.code')}</span>
                      <span dir="ltr" className="ms-1.5 font-mono">
                        {data.code}
                      </span>
                    </Badge>
                  )}
                  <StatusBadge isActive={data.isActive} />
                </div>
              </div>
              <ProductDetailsFields product={data} />
              <BatchSizesSection productId={data.itemId} overlay={batchOverlay} />
              <p className="text-xs text-muted-foreground">
                {t('masterData.modifiedAt')}: {formatJalaliDateTime(data.audit.modifiedAtUtc) || '—'}
              </p>
              <div className="flex flex-wrap gap-2 border-t pt-4">
                <Can permission={MASTER_DATA_PERMISSIONS.productManage}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(true);
                    }}
                  >
                    {t('app.edit')}
                  </Button>
                </Can>
                <Can permission={MASTER_DATA_PERMISSIONS.auditView}>
                  <AuditHistoryDrawer entityType={PRODUCT_ENTITY} entityId={data.itemId} />
                </Can>
              </div>
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && <ProductFormDialog open={editing} onOpenChange={setEditing} product={data} />}
      {data !== undefined && (
        <BatchSizeDialogs
          productId={data.itemId}
          productRowVersion={data.rowVersion}
          overlay={batchOverlay}
        />
      )}
    </>
  );
}
