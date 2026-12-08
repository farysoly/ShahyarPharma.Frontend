import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer, ProvenanceHint, ProvenanceToggle } from '@shahyar/compliance';
import { Can, StatusBadge } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Badge, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useProduct } from '../../api';
import { MASTER_DATA_PERMISSIONS, PRODUCT_ENTITY } from '../../permissions';
import { DataSourceBadge } from '../DataSourceBadge';
import { PlaceholderBadge } from '../PlaceholderBadge';
import { BatchSizesSection } from './BatchSizesSection';
import { ProductDetailsFields } from './ProductDetailsFields';
import { ProductFormDialog } from './ProductFormDialog';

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
  const data = detail.data;
  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        title={data === undefined ? t('masterData.products.title') : data.name}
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
                <PlaceholderBadge isPlaceholder={data.isPlaceholder} />
                <DataSourceBadge dataSourceCode={data.dataSourceCode} />
              </div>
              <ProvenanceToggle />
            </div>
            <ProvenanceHint entityType={PRODUCT_ENTITY} field="*" />
            <ProductDetailsFields product={data} />
            <BatchSizesSection productId={data.itemId} productRowVersion={data.rowVersion} />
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
            <ProductFormDialog open={editing} onOpenChange={setEditing} product={data} />
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
