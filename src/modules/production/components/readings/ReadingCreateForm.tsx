import { problemMessage } from '@shahyar/api';
import { DecimalField, SelectField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import {
  useCreateReading,
  useProcessDefinition,
  useProcessRecords,
  type ParameterReadingResult,
} from '../../api';
import { PRODUCTION_PERMISSIONS } from '../../permissions';

export function ReadingCreateForm({ batchId }: { readonly batchId: number }) {
  const { t } = useTranslation();
  const create = useCreateReading();
  const records = useProcessRecords(batchId);
  const [recordId, setRecordId] = useState('');
  const [parameterId, setParameterId] = useState('');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<ParameterReadingResult | null>(null);
  const recId = parseIntegerText(recordId);
  const record = (records.data ?? []).find((r) => r.id === recId);
  const stepDetail = useProcessDefinition(record?.stepId ?? null);
  const paramOptions = (stepDetail.data?.parameters ?? [])
    .filter((p) => p.isActive)
    .map((p) => ({
      value: toIdValue(p.id),
      label: `${p.code} — ${p.name}`,
    }));
  const noActiveParams =
    record?.stepId !== undefined && stepDetail.isSuccess && paramOptions.length === 0;
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
      {result?.suggestedIpqcDecisionId !== null && result !== null && (
        <Alert variant="warning">
          {t('production.readings.ipqcSuggested')} — <Link to="/ipqc/queue">{t('ipqc.queue.title')}</Link>
        </Alert>
      )}
      {result?.suggestHold === true && (
        <Alert variant="warning">{t('production.readings.holdSuggested')}</Alert>
      )}
      <SelectField
        id="prd-rd-rec"
        label={t('production.records.step')}
        required
        options={(records.data ?? []).map((r) => ({
          value: toIdValue(r.id),
          label: `${formatInteger(r.stepNo)} — ${r.stepName}`,
        }))}
        value={recordId}
        onChange={(v) => {
          setRecordId(v);
          setParameterId('');
        }}
      />
      <div className="grid gap-1">
        <SelectField
          id="prd-rd-par"
          label={t('production.readings.parameter')}
          required
          options={paramOptions}
          value={parameterId}
          onChange={setParameterId}
        />
        {noActiveParams ? (
          <p className="text-sm text-muted-foreground">{t('production.readings.noActiveParameter')}</p>
        ) : null}
      </div>
      <DecimalField
        id="prd-rd-val"
        label={t('production.readings.value')}
        kind="quantity"
        required
        value={value}
        onChange={setValue}
      />
      <Can permission={PRODUCTION_PERMISSIONS.batchExecute}>
        <Button
          className="justify-self-start"
          disabled={
            create.isPending ||
            recId === null ||
            parseIntegerText(parameterId) === null ||
            value.trim() === ''
          }
          onClick={() => {
            const pid = parseIntegerText(parameterId);
            if (recId === null || pid === null) return;
            create.mutate(
              {
                batchId,
                body: { processRecordId: recId, parameterId: pid, value: value.trim(), readAtUtc: null },
              },
              {
                onSuccess: (r) => {
                  setResult(r);
                  setValue('');
                },
              },
            );
          }}
        >
          {t('production.readings.new')}
        </Button>
      </Can>
    </div>
  );
}
