import { problemMessage } from '@shahyar/api';
import { DecimalField, ReasonField } from '@shahyar/form-fields';
import { formatInteger } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateQcDecision, useCreateSample, useQcDecisions, useSamples } from '../../../quality-control';

const BATCH_REF = 'Planning.PlannedBatch';

export function BatchQcPanel({
  plannedBatchId,
  unitId,
  stage,
}: {
  readonly plannedBatchId: number;
  readonly unitId: number | null;
  readonly stage: 'BULK' | 'FINAL';
}) {
  const { t } = useTranslation();
  const samples = useSamples({ refType: BATCH_REF, refId: plannedBatchId, stage, page: 1, pageSize: 20 });
  const decisions = useQcDecisions({ lotId: 0, refType: BATCH_REF, refId: plannedBatchId, stage });
  const createSample = useCreateSample();
  const createDecision = useCreateQcDecision();
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState('');
  const [retentionQty, setRetentionQty] = useState('');
  const latest = decisions.data?.[decisions.data.length - 1];
  const canSample = unitId !== null && unitId > 0 && qty.trim() !== '';
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {samples.isPending || decisions.isPending ? <Spinner label={t('app.loading')} /> : null}
      {samples.isError ? <Alert variant="destructive">{problemMessage(samples.error)}</Alert> : null}
      {decisions.isError ? <Alert variant="destructive">{problemMessage(decisions.error)}</Alert> : null}
      {createSample.isError ? (
        <Alert variant="destructive">{problemMessage(createSample.error)}</Alert>
      ) : null}
      {createDecision.isError ? (
        <Alert variant="destructive">{problemMessage(createDecision.error)}</Alert>
      ) : null}
      <p className="text-sm">
        {t('production.qc.sampleCount')}: {formatInteger(samples.data?.total ?? 0)}
      </p>
      {latest !== undefined ? (
        <p className="text-sm">
          {t('production.qc.latestDecision')}: {latest.decision}
        </p>
      ) : null}
      <DecimalField
        id={`prd-qc-qty-${stage}`}
        label={t('qc.samples.qty')}
        kind="quantity"
        value={qty}
        onChange={setQty}
      />
      <Button
        type="button"
        disabled={!canSample || createSample.isPending}
        onClick={() => {
          if (unitId === null) return;
          createSample.mutate({
            lotId: 0,
            refType: BATCH_REF,
            refId: plannedBatchId,
            qty: qty.trim(),
            unitId,
            containerNos: [],
            stage,
          });
        }}
      >
        {t('qc.samples.create')}
      </Button>
      {stage === 'FINAL' ? (
        <DecimalField
          id="prd-qc-ret"
          label={t('qc.decision.retentionQty')}
          kind="quantity"
          value={retentionQty}
          onChange={setRetentionQty}
        />
      ) : null}
      <ReasonField
        id={`prd-qc-reason-${stage}`}
        label={t('qc.decision.reason')}
        value={reason}
        onChange={setReason}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={createDecision.isPending || (stage === 'FINAL' && retentionQty.trim() === '')}
          onClick={() => {
            createDecision.mutate({
              body: {
                lotId: 0,
                refType: BATCH_REF,
                refId: plannedBatchId,
                decision: 'RELEASE',
                assay: null,
                retestDate: null,
                reason: reason.trim() === '' ? null : reason.trim(),
                signature: null,
                stage,
                retentionQty: stage === 'FINAL' ? retentionQty.trim() : null,
                retentionUnitId: stage === 'FINAL' ? unitId : null,
              },
            });
          }}
        >
          {t('qc.decision.release')}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={createDecision.isPending || reason.trim() === ''}
          onClick={() => {
            createDecision.mutate({
              body: {
                lotId: 0,
                refType: BATCH_REF,
                refId: plannedBatchId,
                decision: 'REJECT',
                assay: null,
                retestDate: null,
                reason: reason.trim(),
                signature: null,
                stage,
                retentionQty: null,
                retentionUnitId: null,
              },
            });
          }}
        >
          {t('qc.decision.reject')}
        </Button>
      </div>
    </section>
  );
}
