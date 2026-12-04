import { formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type { PurchaseOrderDetailView } from '../../api';
import { statusLabel } from '../../statusLabel';

export function PurchaseOrderDetailsFields({ order }: { readonly order: PurchaseOrderDetailView }) {
  const { t } = useTranslation();
  const dash = '—';
  return (
    <dl className="grid gap-2 text-sm">
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.orders.number')}</dt>
        <dd>
          <span dir="ltr" className="font-mono">
            {order.number}
          </span>
        </dd>
      </div>
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.orders.supplier')}</dt>
        <dd>
          <span dir="ltr" className="font-mono">
            {formatInteger(order.supplierId)}
          </span>
        </dd>
      </div>
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.orders.expectedDate')}</dt>
        <dd>{order.expectedDate === null ? dash : formatJalaliDate(order.expectedDate)}</dd>
      </div>
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.order.currency')}</dt>
        <dd>
          <span dir="ltr" className="font-mono">
            {order.currencyCode ?? dash}
          </span>
        </dd>
      </div>
      <div className="grid grid-cols-[8rem_1fr] gap-2">
        <dt className="text-muted-foreground">{t('purchasing.orders.status')}</dt>
        <dd>
          <span dir="ltr" className="font-mono">
            {statusLabel(order.statusName, order.statusCode)}
          </span>
        </dd>
      </div>
    </dl>
  );
}
