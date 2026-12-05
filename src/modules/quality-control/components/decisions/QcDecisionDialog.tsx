import { problemMessage } from '@shahyar/api';
import { DecimalField, JalaliDateField, ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateQcDecision } from '../../api';
import { emptyToNull } from '../../formText';
import { toSignatureRequest } from '../../signature';

export function QcDecisionDialog({
  open,
  onOpenChange,
  lotId,
  lotRowVersion,
  integrity,
  decision,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly lotId: number;
  readonly lotRowVersion: string;
  readonly integrity: { readonly version: number; readonly hash: string } | null;
  readonly decision: string;
}) {
  const { t } = useTranslation();
  const create = useCreateQcDecision();
  const [assay, setAssay] = useState('');
  const [retestDate, setRetestDate] = useState('');
  const [reason, setReason] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const isReject = decision === 'REJECT';
  const title = isReject ? t('qc.decision.reject') : t('qc.decision.release');
  const meaning = isReject ? 'REJECT' : 'RELEASE';
  const snapshot = integrity ?? { version: 0, hash: '' };
  const onSign = async (signature: SignaturePayload) => {
    await create.mutateAsync({
      lotRowVersion,
      body: {
        lotId,
        refType: null,
        refId: null,
        decision,
        assay: emptyToNull(assay),
        retestDate: emptyToNull(retestDate),
        reason: emptyToNull(reason),
        signature: toSignatureRequest(signature),
        stage: null,
        retentionQty: null,
        retentionUnitId: null,
      },
    });
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} closeLabel={t('app.close')}>
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <DecimalField
          id="qc-assay"
          label={t('qc.decision.assay')}
          kind="quantity"
          value={assay}
          onChange={setAssay}
        />
        <JalaliDateField
          id="qc-retest"
          label={t('qc.decision.retestDate')}
          value={retestDate}
          onChange={setRetestDate}
        />
        <ReasonField
          id="qc-reason"
          label={t('qc.decision.reason')}
          required={isReject}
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
            disabled={create.isPending || (isReject && reason.trim() === '')}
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
          integrity={snapshot}
          onSign={onSign}
          onRecordChanged={() => undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
