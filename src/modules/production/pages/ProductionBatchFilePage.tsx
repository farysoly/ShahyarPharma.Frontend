import { problemMessage } from '@shahyar/api';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';
import { useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { BackToListLink } from '../../../shared/ui';
import { useProductionBatch } from '../api';
import { StartProductionBatchDialog } from '../components/batches/StartProductionBatchDialog';
import { BulkQcTab } from '../components/bulk-qc/BulkQcTab';
import { FinalQcTab } from '../components/bulk-qc/FinalQcTab';
import { BatchFileHeader } from '../components/file/BatchFileHeader';
import { BatchFileTabs, type BatchFileTab } from '../components/file/BatchFileTabs';
import { BatchTransitions } from '../components/file/BatchTransitions';
import { HoldsTab } from '../components/holds/HoldsTab';
import { PackagingTab } from '../components/packaging/PackagingTab';
import { ProcessRecordsTab } from '../components/records/ProcessRecordsTab';
import { ReadingsTab } from '../components/readings/ReadingsTab';
import { WasteTab } from '../components/waste/WasteTab';
import { YieldTab } from '../components/yield/YieldTab';

function integerFromUnknown(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = Reflect.get(source, key);
  return typeof raw === 'string' ? parseIntegerText(raw) : null;
}

export function ProductionBatchFilePage() {
  const { t } = useTranslation();
  const batchId = integerFromUnknown(useParams({ strict: false }), 'batchId');
  const detail = useProductionBatch(batchId);
  const [tab, setTab] = useState<BatchFileTab>('process');
  const [starting, setStarting] = useState(false);
  if (batchId === null) return <p>{t('app.notFound')}</p>;
  const batch = detail.data;
  return (
    <>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <BackToListLink to="/production/batches">{t('production.batches.title')}</BackToListLink>
        </div>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {batch !== undefined && (
          <>
            <BatchFileHeader batch={batch} />
            <BatchTransitions
              batch={batch}
              onRecordChanged={() => {
                void detail.refetch();
              }}
              onStart={() => {
                setStarting(true);
              }}
            />
            <BatchFileTabs value={tab} onChange={setTab} />
            {tab === 'process' && (
              <ProcessRecordsTab
                batchId={batch.plannedBatchId}
                productId={batch.productId}
                integrity={batch.integrity}
                isStarted={batch.isStarted}
              />
            )}
            {tab === 'readings' && <ReadingsTab batchId={batch.plannedBatchId} productId={batch.productId} />}
            {tab === 'waste' && <WasteTab batchId={batch.plannedBatchId} />}
            {tab === 'packaging' && <PackagingTab batchId={batch.plannedBatchId} />}
            {tab === 'yield' && <YieldTab batchId={batch.plannedBatchId} />}
            {tab === 'hold' && (
              <HoldsTab
                batchId={batch.plannedBatchId}
                integrity={batch.integrity}
                isStarted={batch.isStarted}
              />
            )}
            {tab === 'bulkQc' && (
              <BulkQcTab
                plannedBatchId={batch.plannedBatchId}
                unitId={batch.actualBatchSizeUnitId ?? batch.batchSizeUnitId}
              />
            )}
            {tab === 'finalQc' && (
              <FinalQcTab
                plannedBatchId={batch.plannedBatchId}
                unitId={batch.actualBatchSizeUnitId ?? batch.batchSizeUnitId}
              />
            )}
            <StartProductionBatchDialog
              open={starting}
              onOpenChange={setStarting}
              batchId={batch.plannedBatchId}
            />
          </>
        )}
      </div>
    </>
  );
}
