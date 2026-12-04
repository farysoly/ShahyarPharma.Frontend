import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';

import type { IntegrityView, TransitionView } from '../api';

export function TransitionActions({
  integrity,
  transitions,
  labelFor,
  pending = false,
  onTransition,
  onRecordChanged,
}: {
  readonly integrity?: IntegrityView | null | undefined;
  readonly transitions: readonly TransitionView[];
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
  const [active, setActive] = useState<TransitionView | null>(null);
  const [reasonOpen, setReasonOpen] = useState(false);
  const [signOpen, setSignOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [running, setRunning] = useState(false);

  const busy = pending || running;
  const needsSignature =
    active !== null && active.requiresSignature && integrity !== undefined && integrity !== null;
  const missingIntegrity =
    active !== null && active.requiresSignature && (integrity === undefined || integrity === null);

  const reasonFor = (tr: TransitionView) => (tr.requiresReason ? reason.trim() : '');

  const run = async (signature?: SignaturePayload) => {
    if (active === null) return;
    setRunning(true);
    setError(null);
    try {
      await onTransition(
        signature
          ? { code: active.code, reason: reasonFor(active), signature }
          : { code: active.code, reason: reasonFor(active) },
      );
      setReasonOpen(false);
      setSignOpen(false);
      setReason('');
      setActive(null);
      onRecordChanged();
    } catch (e) {
      setError(e);
    } finally {
      setRunning(false);
    }
  };

  const showOuterError = error !== null && !reasonOpen && !signOpen;

  return (
    <>
      {showOuterError && (
        <Alert variant="destructive" className="w-full">
          {problemMessage(error)}
        </Alert>
      )}
      {transitions.map((tr) => (
        <Button
          key={tr.code}
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => {
            setActive(tr);
            setReason('');
            setError(null);
            if (!tr.requiresReason && !tr.requiresSignature) {
              setRunning(true);
              void onTransition({ code: tr.code, reason: '' })
                .then(() => {
                  onRecordChanged();
                })
                .catch((e: unknown) => {
                  setError(e);
                })
                .finally(() => {
                  setRunning(false);
                  setActive(null);
                });
              return;
            }
            setReasonOpen(true);
          }}
        >
          {labelFor(tr)}
        </Button>
      ))}
      <Dialog
        open={reasonOpen}
        onOpenChange={(open) => {
          if (!open && !signOpen) setActive(null);
          setReasonOpen(open);
        }}
      >
        <DialogContent
          title={active === null ? t('workflow.transition') : labelFor(active)}
          closeLabel={t('app.close')}
        >
          {error !== null && <Alert variant="destructive">{problemMessage(error)}</Alert>}
          {missingIntegrity && (
            <Alert variant="destructive">{t('error:workflow.transition.integrity_required')}</Alert>
          )}
          {active?.requiresReason && (
            <ReasonField id="workflow-transition-reason" value={reason} onChange={setReason} />
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setReasonOpen(false);
              }}
              disabled={busy}
            >
              {t('app.cancel')}
            </Button>
            <Button
              disabled={busy || missingIntegrity || (active?.requiresReason === true && reason.trim() === '')}
              onClick={() => {
                if (missingIntegrity) return;
                if (needsSignature) {
                  setReasonOpen(false);
                  setSignOpen(true);
                  return;
                }
                void run();
              }}
            >
              {needsSignature ? t('sign.title') : active === null ? t('app.save') : labelFor(active)}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {active?.requiresSignature && integrity !== undefined && integrity !== null && (
        <SignatureDialog
          open={signOpen}
          onOpenChange={(open) => {
            setSignOpen(open);
            if (!open && error !== null) setReasonOpen(true);
          }}
          meaningCode={active.signatureMeaning ?? ''}
          integrity={integrity}
          onSign={(signature) => run(signature)}
          onRecordChanged={onRecordChanged}
        />
      )}
    </>
  );
}
