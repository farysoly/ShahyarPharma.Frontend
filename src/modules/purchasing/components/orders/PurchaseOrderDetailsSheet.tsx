import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useOrder } from '../../api';
import { PURCHASING_PERMISSIONS } from '../../permissions';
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
  const data = detail.data;
  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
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
            </div>
            <PurchaseOrderLinesView order={data} />
            <PurchaseOrderStatusActions
              order={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
            <PurchaseOrderFormDialog open={editing} onOpenChange={setEditing} order={data} />
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
