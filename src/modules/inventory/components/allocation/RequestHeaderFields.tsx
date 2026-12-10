import { formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { useEntityLabels } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { MaterialRequestView } from '../../api';

export function RequestHeaderFields({ request }: { readonly request: MaterialRequestView }) {
  const { t } = useTranslation();
  const { itemLabel } = useEntityLabels({ itemIds: [request.productId] });
  const product = itemLabel(request.productId);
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
      <DetailProperty label={t('inventory.requests.product')} empty={product === '—'}>
        {product === '—' ? <EmptyValue /> : product}
      </DetailProperty>
      <DetailProperty label={t('inventory.requests.status')}>
        <StatusChip code={request.statusCode} />
      </DetailProperty>
      {request.productionEndDate ? (
        <DetailProperty label={t('inventory.allocation.productionEnd')}>
          {formatJalaliDate(request.productionEndDate)}
        </DetailProperty>
      ) : null}
    </DetailSection>
  );
}
