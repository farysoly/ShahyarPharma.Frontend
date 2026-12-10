import { problemMessage } from '@shahyar/api';
import { Alert, Spinner } from '@shahyar/ui';
import { Link, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { BackToListLink } from '../../../shared/ui';
import { useLot } from '../api';
import { LotContainersSection } from '../components/lots/LotContainersSection';
import { LotHeaderFields } from '../components/lots/LotHeaderFields';
import { LotLabelPrintButton } from '../components/lots/LotLabelPrintButton';
import { LotStatusActions } from '../components/lots/LotStatusActions';
import { LotTransactionsSection } from '../components/lots/LotTransactionsSection';
import { integerFromUnknown } from '../formText';

export function LotDetailsPage() {
  const { t } = useTranslation();
  const lotId = integerFromUnknown(useParams({ strict: false }), 'lotId');
  const detail = useLot(lotId);
  if (lotId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  return (
    <>
      <div className="grid gap-4">
        <BackToListLink to="/inventory/lots">{t('inventory.lot.back')}</BackToListLink>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">{t('inventory.lot.details')}</h1>
              <div className="flex flex-wrap items-center gap-2">
                <LotLabelPrintButton lotId={data.id} />
              </div>
            </div>
            <Link
              to="/quality-control/lots/$lotId"
              params={{ lotId: String(data.id) }}
              className="w-fit underline"
            >
              {t('inventory.lot.qcWorkbench')}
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
    </>
  );
}
