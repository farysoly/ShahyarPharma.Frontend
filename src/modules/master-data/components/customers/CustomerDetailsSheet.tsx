import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer, ProvenanceHint, ProvenanceToggle } from '@shahyar/compliance';
import { Can, StatusBadge } from '@shahyar/gmp';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useActivateCustomer, useCustomer, useDeactivateCustomer } from '../../api';
import { CUSTOMER_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { ActivationDialog } from '../ActivationDialog';
import { DataSourceBadge } from '../DataSourceBadge';
import { DetailProperty, DetailSection } from '../DetailProperties';
import { PlaceholderBadge } from '../PlaceholderBadge';
import { CustomerFormDialog } from './CustomerFormDialog';

export function CustomerDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useCustomer(id);
  const activate = useActivateCustomer();
  const deactivate = useDeactivateCustomer();
  const [editing, setEditing] = useState(false);
  const [activation, setActivation] = useState<'activate' | 'deactivate' | null>(null);
  const data = detail.data;
  const pending = activate.isPending || deactivate.isPending;
  const activationError = activate.error ?? deactivate.error;
  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        title={data === undefined ? t('masterData.customers.title') : `${data.code ?? ''} — ${data.name}`}
        closeLabel={t('app.close')}
      >
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <div className="grid gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge isActive={data.isActive} />
                <PlaceholderBadge isPlaceholder={data.isPlaceholder} />
                <DataSourceBadge dataSourceCode={data.dataSourceCode} />
              </div>
              <ProvenanceToggle />
            </div>
            <ProvenanceHint entityType={CUSTOMER_ENTITY} field="*" />
            <DetailSection title={t('masterData.customer.section.identity')}>
              <DetailProperty label={t('masterData.name')} field="name" entityType={CUSTOMER_ENTITY}>
                {data.name}
              </DetailProperty>
            </DetailSection>
            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Can permission={MASTER_DATA_PERMISSIONS.customerManage}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing(true);
                  }}
                >
                  {t('app.edit')}
                </Button>
                {data.isActive ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActivation('deactivate');
                    }}
                  >
                    {t('masterData.deactivate')}
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActivation('activate');
                    }}
                  >
                    {t('masterData.activate')}
                  </Button>
                )}
              </Can>
              <Can permission={MASTER_DATA_PERMISSIONS.auditView}>
                <AuditHistoryDrawer entityType={CUSTOMER_ENTITY} entityId={data.id} />
              </Can>
            </div>
            <CustomerFormDialog open={editing} onOpenChange={setEditing} customer={data} />
            <ActivationDialog
              open={activation !== null}
              onOpenChange={(open) => {
                if (!open) setActivation(null);
              }}
              title={activation === 'deactivate' ? t('masterData.deactivate') : t('masterData.activate')}
              pending={pending}
              error={activationError}
              onConfirm={(changeReason) => {
                const body = { changeReason };
                const done = {
                  onSuccess: () => {
                    setActivation(null);
                  },
                };
                if (activation === 'deactivate') {
                  deactivate.mutate({ id: data.id, rowVersion: data.rowVersion, body }, done);
                  return;
                }
                activate.mutate({ id: data.id, rowVersion: data.rowVersion, body }, done);
              }}
            />
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
