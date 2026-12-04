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
}: {
  readonly grn: GoodsReceiptDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const post = usePostGrn();
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<GoodsReceiptPostResult | null>(null);
  return (
    <Can permission={RECEIVING_PERMISSIONS.grnPost}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setResult(null);
          setOpen(true);
        }}
      >
        {t('receiving.grn.post')}
      </Button>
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
    </Can>
  );
}
