import { JalaliDateField } from '@shahyar/form-fields';
import { problemMessage } from '@shahyar/api';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { showSuccessToast } from '../../../../shared/ui';
import { usePostDeliveryNote, type DeliveryNoteDetail } from '../../api';
import { todayIsoDate } from '../../formText';
import { toSignatureRequest } from '../../signature';

export function PostDeliveryNoteDialog({
  open,
  onOpenChange,
  note,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly note: DeliveryNoteDetail;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const post = usePostDeliveryNote();
  const [dispatchedDate, setDispatchedDate] = useState(note.dispatchedDate ?? todayIsoDate());
  const [signOpen, setSignOpen] = useState(false);
  const integrity = note.integrity ?? { version: 0, hash: '', algorithm: 'SHA256' };
  const onSign = async (signature: SignaturePayload) => {
    await post.mutateAsync({
      id: note.id,
      rowVersion: note.rowVersion,
      body: {
        dispatchedDate,
        signature: toSignatureRequest(signature),
      },
    });
    showSuccessToast(t('fg.delivery.posted'));
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('fg.delivery.post')} closeLabel={t('app.close')}>
        {post.isError && <Alert variant="destructive">{problemMessage(post.error)}</Alert>}
        {note.integrity === null || note.integrity === undefined ? (
          <Alert variant="destructive">{t('error:workflow.transition.integrity_required')}</Alert>
        ) : null}
        <JalaliDateField
          id="dn-post-date"
          label={t('fg.delivery.dispatchedDate')}
          value={dispatchedDate}
          onChange={setDispatchedDate}
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('app.cancel')}
          </Button>
          <Button
            type="button"
            disabled={post.isPending || dispatchedDate.trim() === ''}
            onClick={() => {
              setSignOpen(true);
            }}
          >
            {t('fg.delivery.post')}
          </Button>
        </div>
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="VERIFY"
          meaningTitle={label('signMeaning', 'VERIFY')}
          integrity={integrity}
          onSign={onSign}
          onRecordChanged={() => undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
