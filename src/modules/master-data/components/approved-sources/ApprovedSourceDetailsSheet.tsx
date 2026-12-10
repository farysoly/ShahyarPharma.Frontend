import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { formatJalaliDate } from '@shahyar/lib';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { entityLabel } from '../../../../shared/labels';
import { StatusChip } from '../../../../shared/ui';
import { useTransitionOverlay } from '../../../workflow';
import { useApprovedSource } from '../../api';
import { APPROVED_SOURCE_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';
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
  const overlay = useTransitionOverlay();
  const data = detail.data;
  const blocking = editing || overlay.blocking;
  const refetch = () => {
    void detail.refetch();
  };
  return (
    <>
      <Dialog
        open={id !== null && !blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
        }}
      >
        <SheetContent
          title={
            data === undefined
              ? t('masterData.approvedSources.title')
              : entityLabel(data.itemName, data.itemCode)
          }
          closeLabel={t('app.close')}
        >
          {detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {data !== undefined && (
            <div className="grid gap-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusChip code={data.statusCode} />
                </div>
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
              </div>
              <DetailSection title={t('masterData.asl.section.identity')}>
                <DetailProperty label={t('masterData.asl.supplier')}>
                  {entityLabel(data.supplierName, data.supplierCode)}
                </DetailProperty>
                <DetailProperty label={t('masterData.asl.item')}>
                  {entityLabel(data.itemName, data.itemCode)}
                </DetailProperty>
                <DetailProperty
                  label={t('masterData.asl.manufacturer')}
                  empty={data.manufacturerName === null || data.manufacturerName === ''}
                >
                  {data.manufacturerName === null || data.manufacturerName === '' ? (
                    <EmptyValue />
                  ) : (
                    data.manufacturerName
                  )}
                </DetailProperty>
                <DetailProperty label={t('masterData.asl.validUntil')} empty={data.validUntil === null}>
                  {data.validUntil === null ? <EmptyValue /> : formatJalaliDate(data.validUntil)}
                </DetailProperty>
              </DetailSection>
              <ApprovedSourceStatusActions
                source={data}
                overlay={overlay}
                parts="buttons"
                onRecordChanged={refetch}
              />
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && (
        <ApprovedSourceFormDialog open={editing} onOpenChange={setEditing} source={data} />
      )}
      {data !== undefined && (
        <ApprovedSourceStatusActions
          source={data}
          overlay={overlay}
          parts="dialogs"
          onRecordChanged={refetch}
        />
      )}
    </>
  );
}
