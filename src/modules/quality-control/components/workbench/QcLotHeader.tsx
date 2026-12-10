import { formatDecimal, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import { StatusChip } from '../../../../shared/ui';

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
  const { nameById } = useUnitName();
  const { itemLabel } = useEntityLabels({ itemIds: [lot.itemId] });
  const item = itemLabel(lot.itemId);
  const unitName = nameById(lot.unitId);
  return (
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('qc.queue.lot')}>
        <span dir="ltr" className="font-mono">
          {lot.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('qc.queue.item')} empty={item === '—'}>
        {item === '—' ? <EmptyValue /> : item}
      </DetailProperty>
      <DetailProperty label={t('qc.queue.status')}>
        <StatusChip code={lot.statusCode} />
      </DetailProperty>
      <DetailProperty label={t('qc.queue.qty')}>{formatDecimal(lot.qtyOnHand)}</DetailProperty>
      <DetailProperty label={t('qc.queue.unit')} empty={unitName === ''}>
        {unitName === '' ? <EmptyValue /> : unitName}
      </DetailProperty>
      <DetailProperty label={t('qc.queue.expiry')}>{formatJalaliDate(lot.expiryDate)}</DetailProperty>
    </DetailSection>
  );
}
