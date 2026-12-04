import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

function Row({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function QcLotHeader({
  lot,
}: {
  readonly lot: {
    readonly number: string;
    readonly itemId: number;
    readonly statusCode: string;
    readonly qtyOnHand: string;
    readonly unitId: number;
    readonly expiryDate: string;
  };
}) {
  const { t } = useTranslation();
  return (
    <dl className="grid gap-2 text-sm">
      <Row label={t('qc.queue.lot')}>
        <span dir="ltr" className="font-mono">
          {lot.number}
        </span>
      </Row>
      <Row label={t('qc.queue.item')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(lot.itemId)}
        </span>
      </Row>
      <Row label={t('qc.queue.status')}>
        <span dir="ltr" className="font-mono">
          {lot.statusCode}
        </span>
      </Row>
      <Row label={t('qc.queue.qty')}>{formatDecimal(lot.qtyOnHand)}</Row>
      <Row label={t('qc.queue.unit')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(lot.unitId)}
        </span>
      </Row>
      <Row label={t('qc.queue.expiry')}>{formatJalaliDate(lot.expiryDate)}</Row>
    </dl>
  );
}
