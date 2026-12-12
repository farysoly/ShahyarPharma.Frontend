import { usePermissions } from '@shahyar/gmp';
import { formatDecimal, formatInteger, toPersianDigits } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
import { PRODUCTION_PERMISSIONS, useWasteReport } from '../../production';
import { useElementVisible } from '../useElementVisible';
import { PanelCard } from './DashCard';

export function WasteReportPanel() {
  const { t } = useTranslation();
  const wasteTypeLabel = useLookupLabels('wasteTypes');
  const granted = usePermissions();
  const { setNode, visible } = useElementVisible();
  const canSee = granted.has(PRODUCTION_PERMISSIONS.batchView);
  const report = useWasteReport(canSee && visible);
  if (!canSee) {
    return null;
  }

  return (
    <div ref={setNode} className="h-full min-w-0">
      <PanelCard title={t('dash.waste.title')} hint={t('dash.waste.hint')}>
        {!visible ? null : (
          <>
            {report.isPending && <Spinner label={t('app.loading')} />}
            {report.isError && (
              <p className="text-[12px] text-muted-foreground">{t('dash.waste.unavailable')}</p>
            )}
            {report.data?.causes.length === 0 && (
              <p className="text-[12px] text-muted-foreground">{t('dash.waste.empty')}</p>
            )}
            {report.data?.causes.length ? (
              <ul className="grid gap-1 text-sm">
                {report.data.causes.map((row) => (
                  <li
                    key={`${row.wasteTypeCode}-${toIdValue(row.unitId)}`}
                    className="flex justify-between gap-2"
                  >
                    <span>{wasteTypeLabel(row.wasteTypeCode)}</span>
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
                      key={`${toIdValue(row.year)}-${toIdValue(row.month)}-${toIdValue(row.productId)}`}
                      className="flex justify-between gap-2"
                    >
                      <span dir="ltr" className="font-mono">
                        {`${formatInteger(row.year)}/${toPersianDigits(String(row.month).padStart(2, '0'))}`}
                      </span>
                      <span>{formatDecimal(row.qty)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </PanelCard>
    </div>
  );
}
