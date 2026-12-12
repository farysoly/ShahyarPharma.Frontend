import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { useEntityLabels, useUnitName } from '../../../../shared/pickers';
import { formatQtyWithUnit } from '../../../../shared/qty';
import { StatusChip } from '../../../../shared/ui';
import type { LotDetailView } from '../../api';

export function LotHeaderFields({ lot }: { readonly lot: LotDetailView }) {
  const { t } = useTranslation();
  const { nameById } = useUnitName();
  const { itemLabel } = useEntityLabels({ itemIds: [lot.itemId] });
  const item = itemLabel(lot.itemId);
  const supplierEmpty = lot.supplierLotNo === null || lot.supplierLotNo === '';
  const unitName = nameById(lot.unitId);
  const grnNumber = lot.grnNumber?.trim() ?? '';
  const grnLineNo = lot.grnLineNo;
  return (
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('inventory.lots.number')}>
        <span dir="ltr" className="font-mono">
          {lot.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.item')} empty={item === '—'}>
        {item === '—' ? <EmptyValue /> : item}
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.supplierLotNo')} empty={supplierEmpty}>
        {supplierEmpty ? (
          <EmptyValue />
        ) : (
          <span dir="ltr" className="font-mono">
            {lot.supplierLotNo}
          </span>
        )}
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.status')}>
        <StatusChip code={lot.statusCode} />
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.qtyOnHand')}>
        {formatQtyWithUnit(lot.qtyOnHand, unitName)}
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.unit')} empty={unitName === ''}>
        {unitName === '' ? <EmptyValue /> : unitName}
      </DetailProperty>
      <DetailProperty label={t('inventory.lot.mfgDate')} empty={lot.mfgDate === null}>
        {lot.mfgDate === null ? <EmptyValue /> : formatJalaliDate(lot.mfgDate)}
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.expiryDate')}>
        {formatJalaliDate(lot.expiryDate)}
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.retestDate')} empty={lot.retestDate === null}>
        {lot.retestDate === null ? <EmptyValue /> : formatJalaliDate(lot.retestDate)}
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.assay')} empty={lot.assay === null}>
        {lot.assay === null ? <EmptyValue /> : formatDecimal(lot.assay)}
      </DetailProperty>
      <DetailProperty
        label={t('inventory.lot.grnLine')}
        empty={grnNumber === '' || grnLineNo === null || grnLineNo === undefined}
      >
        {grnNumber === '' || grnLineNo === null || grnLineNo === undefined ? (
          <EmptyValue />
        ) : (
          <>
            <span dir="ltr" className="font-mono">
              {grnNumber}
            </span>
            {' · '}
            {t('picker.line')} {formatInteger(grnLineNo)}
          </>
        )}
      </DetailProperty>
    </DetailSection>
  );
}
