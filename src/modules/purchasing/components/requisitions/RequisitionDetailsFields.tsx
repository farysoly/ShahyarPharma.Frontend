import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection } from '../../../../shared/detail';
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
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('purchasing.requisitions.number')}>
        <span dir="ltr" className="font-mono">
          {requisition.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('purchasing.requisitions.source')}>{source}</DetailProperty>
      <DetailProperty label={t('purchasing.requisitions.status')}>
        <span dir="ltr" className="font-mono">
          {statusLabel(requisition.statusName, requisition.statusCode)}
        </span>
      </DetailProperty>
      <DetailProperty label={t('purchasing.requisitions.lineCount')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(requisition.lineCount)}
        </span>
      </DetailProperty>
    </DetailSection>
  );
}
