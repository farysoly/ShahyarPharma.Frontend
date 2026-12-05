import { problemMessage } from '@shahyar/api';
import { usePermissions } from '@shahyar/gmp';
import { formatDecimal, formatInteger } from '@shahyar/lib';
import { Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { PRODUCTION_PERMISSIONS, useWasteReport } from '../../production';
import { PanelCard } from './DashCard';

export function WasteReportPanel() {
  const { t } = useTranslation();
  const granted = usePermissions();
  const enabled = granted.has(PRODUCTION_PERMISSIONS.batchView);
  const report = useWasteReport(enabled);
  if (!enabled) {
    return null;
  }

  return (
    <PanelCard title={t('dash.waste.title')} hint={t('dash.waste.hint')}>
      {report.isPending && <Spinner label={t('app.loading')} />}
      {report.isError && <p className="text-[12px] text-destructive">{problemMessage(report.error)}</p>}
      {report.data?.causes.length === 0 && (
        <p className="text-[12px] text-muted-foreground">{t('dash.waste.empty')}</p>
      )}
      {report.data?.causes.length ? (
        <ul className="grid gap-1 text-sm">
          {report.data.causes.map((row) => (
            <li
              key={`${row.wasteTypeCode}-${formatInteger(row.unitId)}`}
              className="flex justify-between gap-2"
            >
              <span dir="ltr" className="font-mono">
                {row.wasteTypeCode}
              </span>
              <span>
                {formatDecimal(row.qty)} ({formatInteger(row.batchCount)})
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {report.data?.postedDeliveries.length ? (
        <div className="mt-3">
          <h3 className="mb-1 text-[12px] font-semibold">{t('dash.waste.deliveries')}</h3>
          <ul className="grid gap-1 text-sm">
            {report.data.postedDeliveries.map((row) => (
              <li
                key={`${formatInteger(row.year)}-${formatInteger(row.month)}-${formatInteger(row.productId)}`}
                className="flex justify-between gap-2"
              >
                <span dir="ltr" className="font-mono">
                  {formatInteger(row.year)}/{formatInteger(row.month)}
                </span>
                <span>{formatDecimal(row.qty)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </PanelCard>
  );
}
