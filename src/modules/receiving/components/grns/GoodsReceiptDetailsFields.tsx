import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { GoodsReceiptDetailView } from '../../api';

function Row({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function GoodsReceiptDetailsFields({ grn }: { readonly grn: GoodsReceiptDetailView }) {
  const { t } = useTranslation();
  const dash = '—';
  return (
    <dl className="grid gap-2 text-sm">
      <Row label={t('receiving.grns.number')}>
        <span dir="ltr" className="font-mono">
          {grn.number}
        </span>
      </Row>
      <Row label={t('receiving.grns.purchaseOrder')}>
        <span dir="ltr" className="font-mono">
          {grn.purchaseOrderNumber ?? formatInteger(grn.purchaseOrderId)}
        </span>
      </Row>
      <Row label={t('receiving.grns.supplier')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(grn.supplierId)}
        </span>
      </Row>
      <Row label={t('receiving.grns.receivedAt')}>{formatJalaliDateTime(grn.receivedAtUtc)}</Row>
      <Row label={t('receiving.grn.deliveryDocRef')}>
        <span dir="ltr" className="font-mono">
          {grn.deliveryDocRef ?? dash}
        </span>
      </Row>
      <Row label={t('receiving.grns.status')}>
        <span dir="ltr" className="font-mono">
          {grn.statusCode}
        </span>
      </Row>
    </dl>
  );
}
