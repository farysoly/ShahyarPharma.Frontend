import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { Can, SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Badge, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { StatusChip } from '../../../../shared/ui';
import { destinationStatus, TransitionActions, useTransitionOverlay } from '../../../workflow';
import { useDecideIpqcDecision, useIpqcDecision, useTransitionIpqcDecision } from '../../api';
import { controlPointCaption } from '../../controlPointCaption';
import { emptyToNull } from '../../formText';
import { IPQC_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

function warningText(t: (k: string) => string, code: string): string {
  if (code === 'ipqc.effect.not_defined') return t('ipqc.decision.effectNotDefined');
  if (code === 'ipqc.effect.transition_missing') return t('ipqc.decision.effectTransitionMissing');
  return code;
}

export function IpqcDecisionForm({
  decisionId,
  onClose,
}: {
  readonly decisionId: number;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const detail = useIpqcDecision(decisionId);
  const decide = useDecideIpqcDecision();
  const transition = useTransitionIpqcDecision();
  const overlay = useTransitionOverlay();
  const [outcomeCode, setOutcomeCode] = useState('');
  const [reason, setReason] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const data = detail.data;
  const blocking = signOpen || overlay.blocking;
  const run = async (signature: SignaturePayload) => {
    if (data === undefined) return;
    const updated = await decide.mutateAsync({
      id: data.id,
      rowVersion: data.rowVersion,
      body: {
        outcomeCode,
        decisionReason: emptyToNull(reason),
        signature: toSignatureRequest(signature),
      },
    });
    setSignOpen(false);
    return updated;
  };
  return (
    <>
      <Dialog
        open={!blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
        }}
      >
        <SheetContent title={t('ipqc.decision.title')} closeLabel={t('app.close')}>
          {detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {data !== undefined && (
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
              <h2 className="font-semibold">{t('ipqc.decision.title')}</h2>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span dir="ltr" className="font-mono">
                  {data.number}
                </span>
                <span>{controlPointCaption(t, data.controlPoint)}</span>
                <span>{data.refNumber ?? ''}</span>
                <StatusChip code={data.statusCode} />
                {data.awaitingDeviation && (
                  <Badge variant="warning">{t('ipqc.decision.awaitingDeviation')}</Badge>
                )}
              </div>
              {data.finding !== null && data.finding !== '' && <p>{data.finding}</p>}
              {decide.isError && <Alert variant="destructive">{problemMessage(decide.error)}</Alert>}
              {(data.warnings ?? []).map((w) => (
                <Alert key={w} variant="warning">
                  {warningText(t, w)}
                </Alert>
              ))}
              <LookupSelect
                id="ipqc-outcome"
                label={t('ipqc.decision.outcome')}
                typeCode="ipqcOutcomes"
                value={outcomeCode}
                onChange={setOutcomeCode}
                required
              />
              <ReasonField
                id="ipqc-reason"
                label={t('ipqc.decision.reason')}
                value={reason}
                onChange={setReason}
              />
              <Can permission={IPQC_PERMISSIONS.decisionDecide}>
                <Button
                  className="justify-self-start"
                  disabled={
                    decide.isPending ||
                    data.integrity === undefined ||
                    data.integrity === null ||
                    outcomeCode.trim() === ''
                  }
                  onClick={() => {
                    setSignOpen(true);
                  }}
                >
                  {t('ipqc.decision.submit')}
                </Button>
              </Can>
              <TransitionActions
                overlay={overlay}
                parts="buttons"
                integrity={data.integrity}
                transitions={data.allowedTransitions ?? []}
                labelFor={(tr) => label('transition', tr.code)}
                pending={transition.isPending}
                onTransition={async (args) => {
                  await transition.mutateAsync({
                    id: data.id,
                    rowVersion: data.rowVersion,
                    body: {
                      toStatus: destinationStatus(args.code),
                      changeReason: args.reason === '' ? null : args.reason,
                      signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
                    },
                  });
                }}
                onRecordChanged={() => undefined}
              />
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data?.integrity !== undefined && data.integrity !== null && (
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="APPROVE"
          meaningTitle={label('signMeaning', 'APPROVE')}
          integrity={data.integrity}
          onSign={run}
          onRecordChanged={() => undefined}
        />
      )}
      {data !== undefined && (
        <TransitionActions
          overlay={overlay}
          parts="dialogs"
          integrity={data.integrity}
          transitions={data.allowedTransitions ?? []}
          labelFor={(tr) => label('transition', tr.code)}
          pending={transition.isPending}
          onTransition={async (args) => {
            await transition.mutateAsync({
              id: data.id,
              rowVersion: data.rowVersion,
              body: {
                toStatus: destinationStatus(args.code),
                changeReason: args.reason === '' ? null : args.reason,
                signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
              },
            });
          }}
          onRecordChanged={() => undefined}
        />
      )}
    </>
  );
}
