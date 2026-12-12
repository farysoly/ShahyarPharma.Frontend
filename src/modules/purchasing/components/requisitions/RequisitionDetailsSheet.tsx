import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useTransitionOverlay } from '../../../workflow';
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
  const overlay = useTransitionOverlay();
  const data = detail.data;
  const blocking = editing || toOrder || overlay.blocking;
  return (
    <>
      <Dialog
        open={id !== null && !blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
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
                {data.isEditable && (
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
                )}
                {data.isConvertible && (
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
                )}
              </div>
              <RequisitionLinesView requisition={data} />
              <RequisitionStatusActions
                requisition={data}
                overlay={overlay}
                parts="buttons"
                onRecordChanged={() => undefined}
              />
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && (
        <RequisitionFormDialog
          key={`${toIdValue(data.id)}:${data.rowVersion}`}
          open={editing}
          onOpenChange={setEditing}
          requisition={data}
        />
      )}
      {data !== undefined && (
        <CreateOrderFromRequisitionDialog open={toOrder} onOpenChange={setToOrder} requisition={data} />
      )}
      {data !== undefined && (
        <RequisitionStatusActions
          requisition={data}
          overlay={overlay}
          parts="dialogs"
          onRecordChanged={() => undefined}
        />
      )}
    </>
  );
}
