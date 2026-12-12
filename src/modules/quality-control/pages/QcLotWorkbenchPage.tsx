import { problemMessage } from '@shahyar/api';
import { Alert, Spinner } from '@shahyar/ui';
import { useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { integerFromSearch } from '../../../shared/ids';
import { BackToListLink } from '../../../shared/ui';
import { useLot } from '../../inventory';
import { useSamples } from '../api';
import { QcDecisionPanel } from '../components/decisions/QcDecisionPanel';
import { LotOosSection } from '../components/oos/LotOosSection';
import { SampleResultsSection } from '../components/results/SampleResultsSection';
import { LotSamplesSection } from '../components/samples/LotSamplesSection';
import { QcLotHeader } from '../components/workbench/QcLotHeader';

export function QcLotWorkbenchPage() {
  const { t } = useTranslation();
  const lotId = integerFromSearch(useParams({ strict: false }), 'lotId');
  const [selectedSampleId, setSelectedSampleId] = useState<number | null>(null);
  const detail = useLot(lotId);
  const samples = useSamples({ lotId: lotId ?? 0, page: 1, pageSize: 100 }, lotId !== null);
  const sampleItems = samples.isPlaceholderData ? undefined : samples.data?.items;
  const chosen = sampleItems?.find((row) => row.id === selectedSampleId) ?? null;
  const onlySample = sampleItems?.length === 1 ? (sampleItems[0] ?? null) : null;
  const sample = chosen ?? onlySample;
  if (lotId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  return (
    <>
      <div className="grid gap-4">
        <BackToListLink to="/quality-control/queue">{t('qc.workbench.back')}</BackToListLink>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">{t('qc.workbench.title')}</h1>
            </div>
            <QcLotHeader lot={data} />
            <LotSamplesSection
              lotId={data.id}
              unitId={data.unitId}
              onSelectSample={(row) => {
                setSelectedSampleId(row.id);
              }}
            />
            <SampleResultsSection
              sample={sample}
              {...(sampleItems === undefined ? {} : { sampleCount: sampleItems.length })}
            />
            <QcDecisionPanel
              lotId={data.id}
              lotRowVersion={data.rowVersion}
              integrity={data.integrity ?? null}
            />
            <LotOosSection lotId={data.id} />
          </>
        )}
      </div>
    </>
  );
}
