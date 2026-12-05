import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { useLot } from '../api';
import { LotContainersSection } from '../components/lots/LotContainersSection';
import { LotHeaderFields } from '../components/lots/LotHeaderFields';
import { LotLabelPrintButton } from '../components/lots/LotLabelPrintButton';
import { LotStatusActions } from '../components/lots/LotStatusActions';
import { LotTransactionsSection } from '../components/lots/LotTransactionsSection';
import { integerFromUnknown } from '../formText';

export function LotDetailsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lotId = integerFromUnknown(useParams({ strict: false }), 'lotId');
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
            void navigate({ to: '/inventory/lots' } as never);
          }}
        >
          {t('inventory.lot.back')}
        </Button>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">{t('inventory.lot.details')}</h1>
              <div className="flex flex-wrap items-center gap-2">
                <LotLabelPrintButton lotId={data.id} />
                <ProvenanceToggle />
              </div>
            </div>
            <Link
              to="/quality-control/lots/$lotId"
              params={{ lotId: String(data.id) }}
              className="w-fit underline"
            >
              {t('qc.queue.title')}
            </Link>
            <LotHeaderFields lot={data} />
            <LotContainersSection containers={data.containers} />
            <LotTransactionsSection lotId={data.id} />
            <LotStatusActions
              lot={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
          </>
        )}
      </div>
    </ProvenanceProvider>
  );
}
