import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useRequisition } from '../../api';
import { PURCHASING_PERMISSIONS } from '../../permissions';
import { CreateOrderFromRequisitionDialog } from '../orders/CreateOrderFromRequisitionDialog';
import { RequisitionDetailsFields } from './RequisitionDetailsFields';
import { RequisitionFormDialog } from './RequisitionFormDialog';
import { RequisitionLinesView } from './RequisitionLinesView';
import { RequisitionStatusActions } from './RequisitionStatusActions';

export function RequisitionDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useRequisition(id);
  const [editing, setEditing] = useState(false);
  const [toOrder, setToOrder] = useState(false);
  const data = detail.data;
  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        title={data === undefined ? t('purchasing.requisitions.title') : data.number}
        closeLabel={t('app.close')}
      >
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <div className="grid gap-4">
            <RequisitionDetailsFields requisition={data} />
            <div className="flex flex-wrap gap-2">
              <Can permission={PURCHASING_PERMISSIONS.requisitionManage}>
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
              <Can permission={PURCHASING_PERMISSIONS.orderManage}>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setToOrder(true);
                  }}
                >
                  {t('purchasing.requisition.toOrder')}
                </Button>
              </Can>
            </div>
            <RequisitionLinesView requisition={data} />
            <RequisitionStatusActions
              requisition={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
            <RequisitionFormDialog open={editing} onOpenChange={setEditing} requisition={data} />
            <CreateOrderFromRequisitionDialog open={toOrder} onOpenChange={setToOrder} requisition={data} />
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
