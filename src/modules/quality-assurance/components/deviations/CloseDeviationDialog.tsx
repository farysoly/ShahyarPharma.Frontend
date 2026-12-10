import { problemMessage } from '@shahyar/api';
import { FormField, ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent, Textarea } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { useCloseDeviation, type DeviationDetail } from '../../api';
import { toSignatureRequest } from '../../signature';

export function CloseDeviationDialog({
  open,
  onOpenChange,
  deviation,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly deviation: DeviationDetail;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const close = useCloseDeviation();
  const [summary, setSummary] = useState('');
  const [reason, setReason] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const integrity = deviation.integrity ?? { version: 0, hash: '', algorithm: 'SHA256' };
  const onSign = async (signature: SignaturePayload) => {
    await close.mutateAsync({
      id: deviation.id,
      rowVersion: deviation.versionNumber,
      body: {
        closureSummary: summary.trim(),
        reason: reason.trim(),
        signature: toSignatureRequest(signature),
      },
    });
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('qa.deviations.close')} closeLabel={t('app.close')}>
        {close.isError && <Alert variant="destructive">{problemMessage(close.error)}</Alert>}
        {deviation.integrity === null || deviation.integrity === undefined ? (
          <Alert variant="destructive">{t('error:workflow.transition.integrity_required')}</Alert>
        ) : null}
        <FormField id="qa-close-summary" label={t('qa.deviations.closureSummary')} required>
          <Textarea
            value={summary}
            onChange={(e) => {
              setSummary(e.target.value);
            }}
          />
        </FormField>
        <ReasonField
          id="qa-close-reason"
          label={t('qa.release.reason')}
          required
          value={reason}
          onChange={setReason}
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
            disabled={close.isPending || summary.trim() === '' || reason.trim() === ''}
            onClick={() => {
              setSignOpen(true);
            }}
          >
            {t('qa.deviations.close')}
          </Button>
        </div>
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="APPROVE"
          meaningTitle={label('signMeaning', 'APPROVE')}
          integrity={integrity}
          onSign={onSign}
          onRecordChanged={() => undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
