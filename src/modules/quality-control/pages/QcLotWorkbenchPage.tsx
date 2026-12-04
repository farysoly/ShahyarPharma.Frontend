import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useLot } from '../../inventory';
import { type SampleView } from '../api';
import { QcDecisionPanel } from '../components/decisions/QcDecisionPanel';
import { LotOosSection } from '../components/oos/LotOosSection';
import { SampleResultsSection } from '../components/results/SampleResultsSection';
import { LotSamplesSection } from '../components/samples/LotSamplesSection';
import { QcLotHeader } from '../components/workbench/QcLotHeader';
import { integerFromUnknown } from '../formText';

export function QcLotWorkbenchPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lotId = integerFromUnknown(useParams({ strict: false }), 'lotId');
  const [sample, setSample] = useState<SampleView | null>(null);
  const detail = useLot(lotId);
  if (lotId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => {
            void navigate({ to: '/quality-control/queue' } as never);
          }}
        >
          {t('qc.workbench.back')}
        </Button>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">{t('qc.workbench.title')}</h1>
              <ProvenanceToggle />
            </div>
            <QcLotHeader lot={data} />
            <LotSamplesSection lotId={data.id} unitId={data.unitId} onSelectSample={setSample} />
            <SampleResultsSection sample={sample} />
            <QcDecisionPanel
              lotId={data.id}
              lotRowVersion={data.rowVersion}
              integrity={data.integrity ?? null}
            />
            <LotOosSection lotId={data.id} />
          </>
        )}
      </div>
    </ProvenanceProvider>
  );
}
