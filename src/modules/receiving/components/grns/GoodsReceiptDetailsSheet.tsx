import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGrn } from '../../api';
import { RECEIVING_PERMISSIONS } from '../../permissions';
import { GoodsReceiptDetailsFields } from './GoodsReceiptDetailsFields';
import { GoodsReceiptFormDialog } from './GoodsReceiptFormDialog';
import { GoodsReceiptLinesTable } from './GoodsReceiptLinesTable';
import { GoodsReceiptStatusActions } from './GoodsReceiptStatusActions';
import { PostGoodsReceiptButton } from './PostGoodsReceiptButton';

export function GoodsReceiptDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useGrn(id);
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
        title={data === undefined ? t('receiving.grn.details') : data.number}
        closeLabel={t('app.close')}
      >
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <div className="grid gap-4">
            <GoodsReceiptDetailsFields grn={data} />
            <div className="flex flex-wrap gap-2">
              {data.isEditable !== false && (
                <Can permission={RECEIVING_PERMISSIONS.grnManage}>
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
              <PostGoodsReceiptButton
                grn={data}
                onRecordChanged={() => {
                  void detail.refetch();
                }}
              />
            </div>
            <GoodsReceiptLinesTable lines={data.lines} />
            <GoodsReceiptStatusActions
              grn={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
            <GoodsReceiptFormDialog open={editing} onOpenChange={setEditing} grn={data} />
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
