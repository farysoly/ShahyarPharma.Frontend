import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer } from '@shahyar/compliance';
import { Can, StatusBadge } from '@shahyar/gmp';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useActivateSupplier, useDeactivateSupplier, useSupplier } from '../../api';
import { MASTER_DATA_PERMISSIONS, SUPPLIER_ENTITY } from '../../permissions';
import { ActivationDialog } from '../ActivationDialog';
import { SupplierDetailsFields } from './SupplierDetailsFields';
import { SupplierFormDialog } from './SupplierFormDialog';

export function SupplierDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useSupplier(id);
  const activate = useActivateSupplier();
  const deactivate = useDeactivateSupplier();
  const [editing, setEditing] = useState(false);
  const [activation, setActivation] = useState<'activate' | 'deactivate' | null>(null);
  const data = detail.data;
  const pending = activate.isPending || deactivate.isPending;
  const activationError = activate.error ?? deactivate.error;
  const blocking = editing || activation !== null;
  return (
    <>
      <Dialog
        open={id !== null && !blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
        }}
      >
        <SheetContent
          title={data === undefined ? t('masterData.suppliers.title') : `${data.code ?? ''} — ${data.name}`}
          closeLabel={t('app.close')}
        >
          {detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {data !== undefined && (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge isActive={data.isActive} />
              </div>
              <SupplierDetailsFields supplier={data} />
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
                  <AuditHistoryDrawer entityType={SUPPLIER_ENTITY} entityId={data.id} />
                </Can>
              </div>
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && <SupplierFormDialog open={editing} onOpenChange={setEditing} supplier={data} />}
      {data !== undefined && (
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
      )}
    </>
  );
}
