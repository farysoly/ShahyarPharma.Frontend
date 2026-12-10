import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer } from '@shahyar/compliance';
import { Can, StatusBadge } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Badge, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { entityLabel } from '../../../../shared/labels';
import { useActivateItem, useDeactivateItem, useItem } from '../../api';
import { ITEM_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { ActivationDialog } from '../ActivationDialog';
import { ItemDetailsFields } from './ItemDetailsFields';
import { ItemFormDialog } from './ItemFormDialog';

export function ItemDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useItem(id);
  const activate = useActivateItem();
  const deactivate = useDeactivateItem();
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
          title={data === undefined ? t('masterData.items.title') : entityLabel(data.name, data.code)}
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
              <ItemDetailsFields item={data} />
              <p className="text-xs text-muted-foreground">
                {t('masterData.modifiedAt')}: {formatJalaliDateTime(data.audit.modifiedAtUtc) || '—'}
              </p>
              <div className="flex flex-wrap gap-2 border-t pt-4">
                <Can permission={MASTER_DATA_PERMISSIONS.itemManage}>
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
                  <AuditHistoryDrawer entityType={ITEM_ENTITY} entityId={data.id} />
                </Can>
              </div>
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && editing ? <ItemFormDialog open onOpenChange={setEditing} item={data} /> : null}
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
