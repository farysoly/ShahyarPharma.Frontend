import { formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import type { PurchaseOrderDetailView } from '../../api';
import { statusLabel } from '../../statusLabel';

export function PurchaseOrderDetailsFields({ order }: { readonly order: PurchaseOrderDetailView }) {
  const { t } = useTranslation();
  const currencyEmpty = order.currencyCode === null || order.currencyCode === '';
  return (
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('purchasing.orders.number')}>
        <span dir="ltr" className="font-mono">
          {order.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('purchasing.orders.supplier')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(order.supplierId)}
        </span>
      </DetailProperty>
      <DetailProperty label={t('purchasing.orders.expectedDate')} empty={order.expectedDate === null}>
        {order.expectedDate === null ? <EmptyValue /> : formatJalaliDate(order.expectedDate)}
      </DetailProperty>
      <DetailProperty label={t('purchasing.order.currency')} empty={currencyEmpty}>
        {currencyEmpty ? (
          <EmptyValue />
        ) : (
          <span dir="ltr" className="font-mono">
            {order.currencyCode}
          </span>
        )}
      </DetailProperty>
      <DetailProperty label={t('purchasing.orders.status')}>
        <span dir="ltr" className="font-mono">
          {statusLabel(order.statusName, order.statusCode)}
        </span>
      </DetailProperty>
    </DetailSection>
  );
}
