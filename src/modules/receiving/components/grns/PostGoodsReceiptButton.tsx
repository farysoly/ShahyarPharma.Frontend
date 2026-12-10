import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePostGrn, type GoodsReceiptDetailView, type GoodsReceiptPostResult } from '../../api';
import { RECEIVING_PERMISSIONS } from '../../permissions';
import { PostedLotsAlert } from './PostedLotsAlert';

export function PostGoodsReceiptButton({
  grn,
  onRecordChanged,
  open: openProp,
  onOpenChange,
  parts = 'all',
}: {
  readonly grn: GoodsReceiptDetailView;
  readonly onRecordChanged: () => void;
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly parts?: 'all' | 'buttons' | 'dialogs';
}) {
  const { t } = useTranslation();
  const post = usePostGrn();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [result, setResult] = useState<GoodsReceiptPostResult | null>(null);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setResult(null);
  }
  const showButtons = parts !== 'dialogs';
  const showDialogs = parts !== 'buttons';
  return (
    <Can permission={RECEIVING_PERMISSIONS.grnPost}>
      {showButtons && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setOpen(true);
          }}
        >
          {t('receiving.grn.post')}
        </Button>
      )}
      {showDialogs && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent title={t('receiving.grn.post')} closeLabel={t('app.close')}>
            {post.isError && <Alert variant="destructive">{problemMessage(post.error)}</Alert>}
            {result !== null && <PostedLotsAlert result={result} />}
            {result === null && <p>{t('receiving.grn.postConfirm')}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOpen(false);
                }}
              >
                {t('app.cancel')}
              </Button>
              {result === null && (
                <Button
                  type="button"
                  disabled={post.isPending}
                  onClick={() => {
                    post.mutate(
                      { id: grn.id, rowVersion: grn.rowVersion },
                      {
                        onSuccess: (posted) => {
                          setResult(posted);
                          onRecordChanged();
                        },
                      },
                    );
                  }}
                >
                  {t('receiving.grn.post')}
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Can>
  );
}
