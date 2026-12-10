import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { useReleaseHold, type HoldView, type IntegrityView } from '../../api';
import { CHANGE_REASON_MIN_LENGTH } from '../../formText';
import { toSignatureRequest } from '../../signature';

export function ReleaseHoldDialog({
  open,
  onOpenChange,
  hold,
  integrity,
  isStarted,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly hold: HoldView | null;
  readonly integrity: IntegrityView | null;
  readonly isStarted: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <ReleaseHoldDialogInner
          onOpenChange={onOpenChange}
          hold={hold}
          integrity={integrity}
          isStarted={isStarted}
        />
      ) : null}
    </Dialog>
  );
}

function ReleaseHoldDialogInner({
  onOpenChange,
  hold,
  integrity,
  isStarted,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly hold: HoldView | null;
  readonly integrity: IntegrityView | null;
  readonly isStarted: boolean;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const release = useReleaseHold();
  const [releaseReason, setReleaseReason] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const run = async (signature: SignaturePayload) => {
    if (hold === null) return;
    await release.mutateAsync({
      holdId: hold.id,
      rowVersion: hold.rowVersion,
      body: { releaseReason: releaseReason.trim(), signature: toSignatureRequest(signature) },
    });
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <>
      <DialogContent title={t('production.holds.release')} closeLabel={t('app.close')}>
        {release.isError && <Alert variant="destructive">{problemMessage(release.error)}</Alert>}
        {isStarted && integrity === null && (
          <Alert variant="destructive">{t('error:workflow.transition.integrity_required')}</Alert>
        )}
        <ReasonField
          id="prd-rel-reason"
          label={t('production.holds.releaseReason')}
          value={releaseReason}
          onChange={setReleaseReason}
        />
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
            disabled={release.isPending}
          >
            {t('app.cancel')}
          </Button>
          <Button
            disabled={
              release.isPending ||
              hold === null ||
              integrity === null ||
              releaseReason.trim().length < CHANGE_REASON_MIN_LENGTH
            }
            onClick={() => {
              setSignOpen(true);
            }}
          >
            {t('production.holds.release')}
          </Button>
        </div>
      </DialogContent>
      {integrity !== null && hold !== null && (
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="APPROVE"
          meaningTitle={label('signMeaning', 'APPROVE')}
          integrity={integrity}
          onSign={run}
          onRecordChanged={() => undefined}
        />
      )}
    </>
  );
}
