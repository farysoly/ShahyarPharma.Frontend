import { formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection } from '../../../../shared/detail';
import type { MaterialRequestView } from '../../api';

export function RequestHeaderFields({ request }: { readonly request: MaterialRequestView }) {
  const { t } = useTranslation();
  return (
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('inventory.requests.number')}>
        <span dir="ltr" className="font-mono">
          {request.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('inventory.requests.batch')}>
        <span dir="ltr" className="font-mono">
          {request.batchNumber ?? formatInteger(request.plannedBatchId)}
        </span>
      </DetailProperty>
      <DetailProperty label={t('inventory.requests.product')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(request.productId)}
        </span>
      </DetailProperty>
      <DetailProperty label={t('inventory.requests.status')}>
        <span dir="ltr" className="font-mono">
          {request.statusCode}
        </span>
      </DetailProperty>
      {request.productionEndDate ? (
        <DetailProperty label={t('inventory.allocation.productionEnd')}>
          {formatJalaliDate(request.productionEndDate)}
        </DetailProperty>
      ) : null}
    </DetailSection>
  );
}
