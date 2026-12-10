import { formatJalaliDateTime } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { useEntityLabels } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';
import type { GoodsReceiptDetailView } from '../../api';

export function GoodsReceiptDetailsFields({ grn }: { readonly grn: GoodsReceiptDetailView }) {
  const { t } = useTranslation();
  const { supplierLabel, purchaseOrderLabel } = useEntityLabels({
    supplierIds: [grn.supplierId],
    purchaseOrderIds: [grn.purchaseOrderId],
  });
  const number = grn.purchaseOrderNumber?.trim();
  const po = number !== undefined && number !== '' ? number : purchaseOrderLabel(grn.purchaseOrderId);
  const supplier = supplierLabel(grn.supplierId);
  const deliveryEmpty = grn.deliveryDocRef === null || grn.deliveryDocRef === '';
  return (
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('receiving.grns.number')}>
        <span dir="ltr" className="font-mono">
          {grn.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('receiving.grns.purchaseOrder')} empty={po === '—'}>
        {po === '—' ? (
          <EmptyValue />
        ) : (
          <span dir="ltr" className="font-mono">
            {po}
          </span>
        )}
      </DetailProperty>
      <DetailProperty label={t('receiving.grns.supplier')} empty={supplier === '—'}>
        {supplier === '—' ? <EmptyValue /> : supplier}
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
        <StatusChip code={grn.statusCode} />
      </DetailProperty>
    </DetailSection>
  );
}
