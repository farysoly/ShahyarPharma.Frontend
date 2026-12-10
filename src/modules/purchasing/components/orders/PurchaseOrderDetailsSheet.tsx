import { problemMessage } from '@shahyar/api';
import { Can, usePermissions } from '@shahyar/gmp';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useEntityStatusSet } from '../../../../shared/pickers';
import { RECEIVING_PERMISSIONS } from '../../../receiving';
import { useTransitionOverlay, WORKFLOW_PERMISSIONS } from '../../../workflow';
import { useOrder } from '../../api';
import { PURCHASE_ORDER_ENTITY, PURCHASING_PERMISSIONS } from '../../permissions';
import { PurchaseOrderDetailsFields } from './PurchaseOrderDetailsFields';
import { PurchaseOrderFormDialog } from './PurchaseOrderFormDialog';
import { PurchaseOrderLinesView } from './PurchaseOrderLinesView';
import { PurchaseOrderPrintButton } from './PurchaseOrderPrintButton';
import { PurchaseOrderStatusActions } from './PurchaseOrderStatusActions';

export function PurchaseOrderDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useOrder(id);
  const [editing, setEditing] = useState(false);
  const overlay = useTransitionOverlay();
  const canReadSets = usePermissions().has(WORKFLOW_PERMISSIONS.statusSetView);
  const statusSet = useEntityStatusSet(PURCHASE_ORDER_ENTITY, canReadSets);
  const data = detail.data;
  const currentStatus =
    data === undefined ? undefined : statusSet.statuses.find((row) => row.code === data.statusCode);
  const statusSetFailed = !canReadSets || statusSet.isError;
  const canCreateGrn =
    !statusSet.isPending &&
    !statusSetFailed &&
    currentStatus !== undefined &&
    !currentStatus.isInitial &&
    !currentStatus.isTerminal;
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
          title={data === undefined ? t('purchasing.orders.title') : data.number}
          closeLabel={t('app.close')}
        >
          {detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {data !== undefined && (
            <div className="grid gap-4">
              <PurchaseOrderDetailsFields order={data} />
              <div className="flex flex-wrap gap-2">
                <Can permission={PURCHASING_PERMISSIONS.orderManage}>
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
                <PurchaseOrderPrintButton orderId={data.id} />
                <Can permission={RECEIVING_PERMISSIONS.grnView}>
                  <Link
                    to="/receiving/grns"
                    search={{ purchaseOrderId: data.id }}
                    className="inline-flex items-center text-sm underline"
                  >
                    {t('purchasing.order.grns')}
                  </Link>
                </Can>
                <Can permission={RECEIVING_PERMISSIONS.grnManage}>
                  {canCreateGrn ? (
                    <Link
                      to="/receiving/grns"
                      search={{ purchaseOrderId: data.id, new: '1' }}
                      className="inline-flex items-center text-sm underline"
                    >
                      {t('purchasing.order.createGrn')}
                    </Link>
                  ) : null}
                </Can>
              </div>
              <Can permission={RECEIVING_PERMISSIONS.grnManage}>
                {statusSetFailed ? (
                  <p className="text-sm text-muted-foreground">
                    {t('purchasing.order.createGrnStatusUnknown')}
                  </p>
                ) : null}
              </Can>
              <PurchaseOrderLinesView order={data} />
              <PurchaseOrderStatusActions
                order={data}
                overlay={overlay}
                parts="buttons"
                onRecordChanged={refetch}
              />
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && (
        <PurchaseOrderFormDialog open={editing} onOpenChange={setEditing} order={data} />
      )}
      {data !== undefined && (
        <PurchaseOrderStatusActions
          order={data}
          overlay={overlay}
          parts="dialogs"
          onRecordChanged={refetch}
        />
      )}
    </>
  );
}
