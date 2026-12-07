import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { Can, SignatureDialog, StatusBadge, type SignaturePayload } from '@shahyar/gmp';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Badge, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { destinationStatus, TransitionActions } from '../../../workflow';
import { useDecideIpqcDecision, useIpqcDecision, useTransitionIpqcDecision } from '../../api';
import { emptyToNull } from '../../formText';
import { IPQC_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

function warningText(t: (k: string) => string, code: string): string {
  if (code === 'ipqc.effect.not_defined') return t('ipqc.decision.effectNotDefined');
  if (code === 'ipqc.effect.transition_missing') return t('ipqc.decision.effectTransitionMissing');
  return code;
}

export function IpqcDecisionForm({ decisionId }: { readonly decisionId: number }) {
  const { t } = useTranslation();
  const detail = useIpqcDecision(decisionId);
  const decide = useDecideIpqcDecision();
  const transition = useTransitionIpqcDecision();
  const [outcomeCode, setOutcomeCode] = useState('');
  const [reason, setReason] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const data = detail.data;
  if (detail.isPending) return <Spinner label={t('app.loading')} />;
  if (detail.isError) return <Alert variant="destructive">{problemMessage(detail.error)}</Alert>;
  if (data === undefined) return null;
  const run = async (signature: SignaturePayload) => {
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
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <h2 className="font-semibold">{t('ipqc.decision.title')}</h2>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span dir="ltr" className="font-mono">
          {data.number}
        </span>
        <span dir="ltr" className="font-mono">
          {data.controlPoint}
        </span>
        <span>{data.refNumber ?? ''}</span>
        <StatusBadge isActive label={data.statusCode} />
        {data.awaitingDeviation && <Badge variant="warning">{t('ipqc.decision.awaitingDeviation')}</Badge>}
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
      <ReasonField id="ipqc-reason" label={t('ipqc.decision.reason')} value={reason} onChange={setReason} />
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
        integrity={data.integrity}
        transitions={data.allowedTransitions ?? []}
        labelFor={(tr) => tr.code}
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
      {data.integrity !== undefined && data.integrity !== null && (
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="APPROVE"
          integrity={data.integrity}
          onSign={run}
          onRecordChanged={() => undefined}
        />
      )}
    </div>
  );
}
