import { formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { useEntityLabels } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { PurchaseOrderDetailView } from '../../api';

export function PurchaseOrderDetailsFields({ order }: { readonly order: PurchaseOrderDetailView }) {
  const { t } = useTranslation();
  const { supplierLabel } = useEntityLabels({ supplierIds: [order.supplierId] });
  const currencyCode = order.currencyCode?.trim() ?? '';
  const supplier = supplierLabel(order.supplierId);
  return (
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('purchasing.orders.number')}>
        <span dir="ltr" className="font-mono">
          {order.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('purchasing.orders.supplier')} empty={supplier === '—'}>
        {supplier === '—' ? <EmptyValue /> : supplier}
      </DetailProperty>
      <DetailProperty label={t('purchasing.orders.expectedDate')} empty={order.expectedDate === null}>
        {order.expectedDate === null ? <EmptyValue /> : formatJalaliDate(order.expectedDate)}
      </DetailProperty>
      <DetailProperty label={t('purchasing.order.currency')} empty={currencyCode === ''}>
        {currencyCode === '' ? (
          <EmptyValue />
        ) : (
          t(`picker.currency.${currencyCode.toLowerCase()}`, { defaultValue: currencyCode })
        )}
      </DetailProperty>
      <DetailProperty label={t('purchasing.orders.status')}>
        <StatusChip code={order.statusCode} />
      </DetailProperty>
    </DetailSection>
  );
}
