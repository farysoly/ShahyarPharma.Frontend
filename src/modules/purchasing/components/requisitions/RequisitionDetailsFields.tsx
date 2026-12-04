import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type { PurchaseRequisitionDetailView } from '../../api';
import { statusLabel } from '../../statusLabel';

export function RequisitionDetailsFields({
  requisition,
}: {
  readonly requisition: PurchaseRequisitionDetailView;
}) {
  const { t } = useTranslation();
  const source =
    requisition.mrpRunId === null
      ? t('purchasing.requisitions.sourceManual')
      : t('purchasing.requisitions.sourceMrp');
  return (
    <dl className="grid gap-2 text-sm">
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.requisitions.number')}</dt>
        <dd>
          <span dir="ltr" className="font-mono">
            {requisition.number}
          </span>
        </dd>
      </div>
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.requisitions.source')}</dt>
        <dd>{source}</dd>
      </div>
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.requisitions.status')}</dt>
        <dd>
          <span dir="ltr" className="font-mono">
            {statusLabel(requisition.statusName, requisition.statusCode)}
          </span>
        </dd>
      </div>
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.requisitions.lineCount')}</dt>
        <dd>
          <span dir="ltr" className="font-mono">
            {formatInteger(requisition.lineCount)}
          </span>
        </dd>
      </div>
    </dl>
  );
}
