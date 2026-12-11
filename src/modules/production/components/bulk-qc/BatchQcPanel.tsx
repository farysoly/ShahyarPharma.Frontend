import { problemMessage } from '@shahyar/api';
import { DecimalField, ReasonField, SelectField } from '@shahyar/form-fields';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import {
  SampleResultsSection,
  useCreateQcDecision,
  useCreateSample,
  useQcDecisions,
  useSamples,
} from '../../../quality-control';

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
  const [selectedSampleId, setSelectedSampleId] = useState<number | null>(null);
  const sampleItems = samples.data?.items ?? [];
  const selectedSample =
    selectedSampleId === null ? undefined : sampleItems.find((row) => row.id === selectedSampleId);
  const currentSample = selectedSample ?? sampleItems[sampleItems.length - 1] ?? null;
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
          createSample.mutate(
            {
              lotId: 0,
              refType: BATCH_REF,
              refId: plannedBatchId,
              qty: qty.trim(),
              unitId,
              containerNos: [],
              stage,
            },
            {
              onSuccess: () => {
                setSelectedSampleId(null);
              },
            },
          );
        }}
      >
        {t('qc.samples.create')}
      </Button>
      {samples.isPending ? null : (
        <div className="grid gap-2 md:col-span-2">
          {sampleItems.length > 1 ? (
            <SelectField
              id={`prd-qc-sample-${stage}`}
              label={t('qc.samples.number')}
              options={sampleItems.map((row) => ({
                value: toIdValue(row.id),
                label: row.number,
              }))}
              value={currentSample === null ? '' : toIdValue(currentSample.id)}
              onChange={(next) => {
                setSelectedSampleId(parseIntegerText(next));
              }}
            />
          ) : currentSample !== null ? (
            <p className="text-sm">
              {t('qc.samples.number')}:{' '}
              <span dir="ltr" className="font-mono">
                {currentSample.number}
              </span>
            </p>
          ) : null}
          <SampleResultsSection sample={currentSample} sampleCount={sampleItems.length} />
        </div>
      )}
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
