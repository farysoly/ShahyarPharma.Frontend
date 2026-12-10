import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { useRecordReleaseDecision, type IntegrityView } from '../../api';
import { emptyToNull } from '../../formText';
import { toSignatureRequest } from '../../signature';

export function ReleaseDecisionDialog({
  open,
  onOpenChange,
  batchId,
  decision,
  integrity,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
  readonly decision: 'RELEASE' | 'REJECT' | 'REWORK';
  readonly integrity: IntegrityView | null;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const record = useRecordReleaseDecision();
  const [reason, setReason] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const title =
    decision === 'RELEASE'
      ? t('qa.release.release')
      : decision === 'REJECT'
        ? t('qa.release.reject')
        : t('qa.release.rework');
  const meaning = decision === 'RELEASE' ? 'RELEASE' : 'REJECT';
  const snapshot = integrity ?? { version: 0, hash: '', algorithm: 'SHA256' };
  const onSign = async (signature: SignaturePayload) => {
    await record.mutateAsync({
      batchId,
      decision,
      reason: emptyToNull(reason),
      signature: toSignatureRequest(signature),
    });
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} closeLabel={t('app.close')}>
        {record.isError && <Alert variant="destructive">{problemMessage(record.error)}</Alert>}
        {integrity === null && (
          <Alert variant="destructive">{t('error:workflow.transition.integrity_required')}</Alert>
        )}
        <ReasonField
          id="qa-release-reason"
          label={t('qa.release.reason')}
          required={decision !== 'RELEASE'}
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
            disabled={record.isPending || (decision !== 'RELEASE' && reason.trim() === '')}
            onClick={() => {
              setSignOpen(true);
            }}
          >
            {title}
          </Button>
        </div>
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode={meaning}
          meaningTitle={label('signMeaning', meaning)}
          integrity={snapshot}
          onSign={onSign}
          onRecordChanged={() => undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
