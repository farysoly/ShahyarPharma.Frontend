import { problemMessage } from '@shahyar/api';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField } from '../../../shared/form';
import { useCodeLabel } from '../../../shared/labels';
import type { IntegrityView, TransitionView } from '../api';
import { CHANGE_REASON_MIN_ERROR, isChangeReasonValid } from '../changeReason';
import type { TransitionOverlayState } from './useTransitionOverlay';

function resolveChangeReason(fieldReason: string, signature?: SignaturePayload): string {
  const fromField = fieldReason.trim();
  if (isChangeReasonValid(fromField)) {
    return fromField;
  }
  return signature?.reason?.trim() ?? '';
}

export function TransitionActionDialogs({
  overlay,
  integrity,
  labelFor,
  pending = false,
  onTransition,
  onRecordChanged,
}: {
  readonly overlay: TransitionOverlayState;
  readonly integrity?: IntegrityView | null | undefined;
  readonly labelFor: (tr: TransitionView) => string;
  readonly pending?: boolean;
  readonly onTransition: (args: {
    code: string;
    reason: string;
    signature?: SignaturePayload;
  }) => Promise<unknown>;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const busy = pending || overlay.running;
  const active = overlay.active;
  const needsSignature =
    active !== null && active.requiresSignature && integrity !== undefined && integrity !== null;
  const missingIntegrity =
    active !== null && active.requiresSignature && (integrity === undefined || integrity === null);
  const reasonReady = isChangeReasonValid(overlay.reason);

  const run = async (signature?: SignaturePayload) => {
    if (active === null) return;
    const changeReason = resolveChangeReason(overlay.reason, signature);
    if (!isChangeReasonValid(changeReason)) {
      overlay.setSignOpen(false);
      overlay.setReasonOpen(true);
      overlay.setReasonError(CHANGE_REASON_MIN_ERROR);
      return;
    }
    overlay.setRunning(true);
    overlay.setError(null);
    overlay.setReasonError(undefined);
    try {
      await onTransition(
        signature === undefined
          ? { code: active.code, reason: changeReason }
          : { code: active.code, reason: changeReason, signature },
      );
      overlay.setReasonOpen(false);
      overlay.setSignOpen(false);
      overlay.setReason('');
      overlay.setActive(null);
      onRecordChanged();
    } catch (e) {
      overlay.setError(e);
    } finally {
      overlay.setRunning(false);
    }
  };

  return (
    <>
      <Dialog
        open={overlay.reasonOpen}
        onOpenChange={(open) => {
          if (!open && !overlay.signOpen) overlay.setActive(null);
          overlay.setReasonOpen(open);
        }}
      >
        <DialogContent
          title={active === null ? t('workflow.transition') : labelFor(active)}
          closeLabel={t('app.close')}
        >
          {overlay.error !== null && <Alert variant="destructive">{problemMessage(overlay.error)}</Alert>}
          {missingIntegrity && (
            <Alert variant="destructive">{t('error:workflow.transition.integrity_required')}</Alert>
          )}
          <ChangeReasonField
            id="workflow-transition-reason"
            value={overlay.reason}
            onChange={(v) => {
              overlay.setReason(v);
              overlay.setReasonError(undefined);
            }}
            error={overlay.reasonError === undefined ? undefined : t(overlay.reasonError)}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                overlay.setReasonOpen(false);
              }}
              disabled={busy}
            >
              {t('app.cancel')}
            </Button>
            <Button
              disabled={busy || missingIntegrity || !reasonReady}
              onClick={() => {
                if (missingIntegrity || !reasonReady) {
                  overlay.setReasonError(CHANGE_REASON_MIN_ERROR);
                  return;
                }
                if (needsSignature) {
                  overlay.setReasonOpen(false);
                  overlay.setSignOpen(true);
                  return;
                }
                void run();
              }}
            >
              {active === null ? t('app.save') : labelFor(active)}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {active?.requiresSignature && integrity !== undefined && integrity !== null && (
        <SignatureDialog
          open={overlay.signOpen}
          onOpenChange={(open) => {
            overlay.setSignOpen(open);
            if (!open && overlay.error !== null) overlay.setReasonOpen(true);
          }}
          meaningCode={active.signatureMeaning ?? ''}
          meaningTitle={label('signMeaning', active.signatureMeaning ?? '')}
          integrity={integrity}
          onSign={(signature) => run(signature)}
          onRecordChanged={onRecordChanged}
        />
      )}
    </>
  );
}
