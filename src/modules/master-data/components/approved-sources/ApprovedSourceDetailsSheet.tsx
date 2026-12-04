import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer, ProvenanceHint, ProvenanceToggle } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { formatJalaliDate } from '@shahyar/lib';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useApprovedSource } from '../../api';
import { APPROVED_SOURCE_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { DataSourceBadge } from '../DataSourceBadge';
import { PlaceholderBadge } from '../PlaceholderBadge';
import { ApprovedSourceFormDialog } from './ApprovedSourceFormDialog';
import { ApprovedSourceStatusActions } from './ApprovedSourceStatusActions';

export function ApprovedSourceDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useApprovedSource(id);
  const [editing, setEditing] = useState(false);
  const data = detail.data;
  const dash = '—';
  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        title={data === undefined ? t('masterData.approvedSources.title') : data.itemName}
        closeLabel={t('app.close')}
      >
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span dir="ltr" className="font-mono">
                {data.statusCode}
              </span>
              <PlaceholderBadge isPlaceholder={data.isPlaceholder} />
              <DataSourceBadge dataSourceCode={data.dataSourceCode} />
              <ProvenanceToggle />
            </div>
            <ProvenanceHint entityType={APPROVED_SOURCE_ENTITY} field="*" />
            <dl className="grid gap-2 text-sm">
              <div className="grid grid-cols-[8rem_1fr] gap-2">
                <dt className="text-muted-foreground">{t('masterData.asl.supplier')}</dt>
                <dd>
                  {data.supplierCode === null || data.supplierCode === ''
                    ? data.supplierName
                    : `${data.supplierCode} — ${data.supplierName}`}
                </dd>
              </div>
              <div className="grid grid-cols-[8rem_1fr] gap-2">
                <dt className="text-muted-foreground">{t('masterData.asl.item')}</dt>
                <dd>
                  {data.itemCode === null || data.itemCode === ''
                    ? data.itemName
                    : `${data.itemCode} — ${data.itemName}`}
                </dd>
              </div>
              <div className="grid grid-cols-[8rem_1fr] gap-2">
                <dt className="text-muted-foreground">{t('masterData.asl.manufacturer')}</dt>
                <dd>{data.manufacturerName ?? dash}</dd>
              </div>
              <div className="grid grid-cols-[8rem_1fr] gap-2">
                <dt className="text-muted-foreground">{t('masterData.asl.validUntil')}</dt>
                <dd>{data.validUntil === null ? dash : formatJalaliDate(data.validUntil)}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2">
              <Can permission={MASTER_DATA_PERMISSIONS.supplierManage}>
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
                <AuditHistoryDrawer entityType={APPROVED_SOURCE_ENTITY} entityId={data.id} />
              </Can>
            </div>
            <ApprovedSourceStatusActions
              source={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
            <ApprovedSourceFormDialog open={editing} onOpenChange={setEditing} source={data} />
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
