import { problemMessage } from '@shahyar/api';
import { DecimalField, ReasonField, SelectField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useCodeLabel } from '../../../../shared/labels';
import {
  SampleResultsSection,
  useCreateQcDecision,
  useCreateSample,
  useQcDecisions,
  useSamples,
} from '../../../quality-control';
import { emptyToNull } from '../../formText';
import { toSignatureRequest } from '../../signature';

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
  const { label } = useCodeLabel();
  const samples = useSamples({ refType: BATCH_REF, refId: plannedBatchId, stage, page: 1, pageSize: 20 });
  const decisions = useQcDecisions({ lotId: 0, refType: BATCH_REF, refId: plannedBatchId, stage });
  const createSample = useCreateSample();
  const createDecision = useCreateQcDecision();
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState('');
  const [retentionQty, setRetentionQty] = useState('');
  const [selectedSampleId, setSelectedSampleId] = useState<number | null>(null);
  const [signKind, setSignKind] = useState<'RELEASE' | 'REJECT' | null>(null);
  const sampleItems = samples.data?.items ?? [];
  const selectedSample =
    selectedSampleId === null ? undefined : sampleItems.find((row) => row.id === selectedSampleId);
  const currentSample = selectedSample ?? sampleItems[sampleItems.length - 1] ?? null;
  const latest = decisions.data?.[decisions.data.length - 1];
  const canSample = unitId !== null && unitId > 0 && qty.trim() !== '';
  const meaning = signKind === 'REJECT' ? 'REJECT' : 'RELEASE';
  const onSign = async (signature: SignaturePayload) => {
    if (signKind === null) return;
    const isRelease = signKind === 'RELEASE';
    await createDecision.mutateAsync({
      body: {
        lotId: 0,
        refType: BATCH_REF,
        refId: plannedBatchId,
        decision: signKind,
        assay: null,
        retestDate: null,
        reason: emptyToNull(reason),
        signature: toSignatureRequest(signature),
        stage,
        retentionQty: isRelease && stage === 'FINAL' ? retentionQty.trim() : null,
        retentionUnitId: isRelease && stage === 'FINAL' ? unitId : null,
      },
    });
    setSignKind(null);
  };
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
          {t('production.qc.latestDecision')}: {label('qcDecision', latest.decision)}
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
        <div className="grid gap-1">
          <DecimalField
            id="prd-qc-ret"
            label={t('qc.decision.retentionQty')}
            kind="quantity"
            required
            value={retentionQty}
            onChange={setRetentionQty}
          />
          <p className="text-sm text-muted-foreground">{t('qc.decision.retentionHint')}</p>
        </div>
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
          disabled={
            createDecision.isPending ||
            (stage === 'FINAL' && (retentionQty.trim() === '' || unitId === null || unitId <= 0))
          }
          onClick={() => {
            createDecision.reset();
            setSignKind('RELEASE');
          }}
        >
          {t('qc.decision.release')}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={createDecision.isPending || reason.trim() === ''}
          onClick={() => {
            createDecision.reset();
            setSignKind('REJECT');
          }}
        >
          {t('qc.decision.reject')}
        </Button>
      </div>
      <SignatureDialog
        open={signKind !== null}
        onOpenChange={(open) => {
          if (!open) setSignKind(null);
        }}
        meaningCode={meaning}
        meaningTitle={label('signMeaning', meaning)}
        // تصمیم هنوز ساخته نشده؛ نسخه و hash را سرور می‌گذارد
        integrity={{ version: 0, hash: '' }}
        onSign={onSign}
        onRecordChanged={() => undefined}
      />
    </section>
  );
}
