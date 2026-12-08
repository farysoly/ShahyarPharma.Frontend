import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection } from '../../../../shared/detail';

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
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('qc.queue.lot')}>
        <span dir="ltr" className="font-mono">
          {lot.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('qc.queue.item')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(lot.itemId)}
        </span>
      </DetailProperty>
      <DetailProperty label={t('qc.queue.status')}>
        <span dir="ltr" className="font-mono">
          {lot.statusCode}
        </span>
      </DetailProperty>
      <DetailProperty label={t('qc.queue.qty')}>{formatDecimal(lot.qtyOnHand)}</DetailProperty>
      <DetailProperty label={t('qc.queue.unit')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(lot.unitId)}
        </span>
      </DetailProperty>
      <DetailProperty label={t('qc.queue.expiry')}>{formatJalaliDate(lot.expiryDate)}</DetailProperty>
    </DetailSection>
  );
}
