import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import type { GoodsReceiptDetailView } from '../../api';

export function GoodsReceiptDetailsFields({ grn }: { readonly grn: GoodsReceiptDetailView }) {
  const { t } = useTranslation();
  const po =
    grn.purchaseOrderNumber === null || grn.purchaseOrderNumber === ''
      ? formatInteger(grn.purchaseOrderId)
      : grn.purchaseOrderNumber;
  const deliveryEmpty = grn.deliveryDocRef === null || grn.deliveryDocRef === '';
  return (
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('receiving.grns.number')}>
        <span dir="ltr" className="font-mono">
          {grn.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('receiving.grns.purchaseOrder')}>
        <span dir="ltr" className="font-mono">
          {po}
        </span>
      </DetailProperty>
      <DetailProperty label={t('receiving.grns.supplier')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(grn.supplierId)}
        </span>
      </DetailProperty>
      <DetailProperty label={t('receiving.grns.receivedAt')}>
        {formatJalaliDateTime(grn.receivedAtUtc)}
      </DetailProperty>
      <DetailProperty label={t('receiving.grn.deliveryDocRef')} empty={deliveryEmpty}>
        {deliveryEmpty ? (
          <EmptyValue />
        ) : (
          <span dir="ltr" className="font-mono">
            {grn.deliveryDocRef}
          </span>
        )}
      </DetailProperty>
      <DetailProperty label={t('receiving.grns.status')}>
        <span dir="ltr" className="font-mono">
          {grn.statusCode}
        </span>
      </DetailProperty>
    </DetailSection>
  );
}
