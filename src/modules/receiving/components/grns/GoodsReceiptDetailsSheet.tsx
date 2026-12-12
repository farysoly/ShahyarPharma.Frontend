import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useTransitionOverlay } from '../../../workflow';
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
  const [posting, setPosting] = useState(false);
  const overlay = useTransitionOverlay();
  const data = detail.data;
  const blocking = editing || posting || overlay.blocking;
  return (
    <>
      <Dialog
        open={id !== null && !blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
        }}
      >
        <SheetContent
          title={data === undefined ? t('receiving.grn.details') : data.number}
          closeLabel={t('app.close')}
        >
          {detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {data !== undefined && (
            <div className="grid min-w-0 gap-4 overflow-x-hidden">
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
                  open={posting}
                  onOpenChange={setPosting}
                  parts="buttons"
                  onRecordChanged={() => undefined}
                />
              </div>
              <GoodsReceiptLinesTable lines={data.lines} />
              <GoodsReceiptStatusActions
                grn={data}
                overlay={overlay}
                parts="buttons"
                onRecordChanged={() => undefined}
              />
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && (
        <GoodsReceiptFormDialog
          key={`${toIdValue(data.id)}:${data.rowVersion}`}
          open={editing}
          onOpenChange={setEditing}
          grn={data}
        />
      )}
      {data !== undefined && (
        <PostGoodsReceiptButton
          grn={data}
          open={posting}
          onOpenChange={setPosting}
          parts="dialogs"
          onRecordChanged={() => undefined}
        />
      )}
      {data !== undefined && (
        <GoodsReceiptStatusActions
          grn={data}
          overlay={overlay}
          parts="dialogs"
          onRecordChanged={() => undefined}
        />
      )}
    </>
  );
}
