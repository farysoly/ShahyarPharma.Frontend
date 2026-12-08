import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer, ProvenanceHint, ProvenanceToggle } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { formatJalaliDate } from '@shahyar/lib';
import { Alert, Badge, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useApprovedSource } from '../../api';
import { APPROVED_SOURCE_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { DataSourceBadge } from '../DataSourceBadge';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';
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
          <div className="grid gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">
                  <span dir="ltr" className="font-mono">
                    {data.statusCode}
                  </span>
                </Badge>
                <PlaceholderBadge isPlaceholder={data.isPlaceholder} />
                <DataSourceBadge dataSourceCode={data.dataSourceCode} />
              </div>
              <div className="flex flex-wrap gap-2">
                <ProvenanceToggle />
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
            </div>
            <ProvenanceHint entityType={APPROVED_SOURCE_ENTITY} field="*" />
            <DetailSection title={t('masterData.asl.section.identity')}>
              <DetailProperty
                label={t('masterData.asl.supplier')}
                field="supplierId"
                entityType={APPROVED_SOURCE_ENTITY}
              >
                {data.supplierCode === null || data.supplierCode === ''
                  ? data.supplierName
                  : `${data.supplierCode} — ${data.supplierName}`}
              </DetailProperty>
              <DetailProperty
                label={t('masterData.asl.item')}
                field="itemId"
                entityType={APPROVED_SOURCE_ENTITY}
              >
                {data.itemCode === null || data.itemCode === ''
                  ? data.itemName
                  : `${data.itemCode} — ${data.itemName}`}
              </DetailProperty>
              <DetailProperty
                label={t('masterData.asl.manufacturer')}
                field="manufacturerName"
                entityType={APPROVED_SOURCE_ENTITY}
                empty={data.manufacturerName === null || data.manufacturerName === ''}
              >
                {data.manufacturerName === null || data.manufacturerName === '' ? (
                  <EmptyValue />
                ) : (
                  data.manufacturerName
                )}
              </DetailProperty>
              <DetailProperty
                label={t('masterData.asl.validUntil')}
                field="validUntil"
                entityType={APPROVED_SOURCE_ENTITY}
                empty={data.validUntil === null}
              >
                {data.validUntil === null ? <EmptyValue /> : formatJalaliDate(data.validUntil)}
              </DetailProperty>
            </DetailSection>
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
