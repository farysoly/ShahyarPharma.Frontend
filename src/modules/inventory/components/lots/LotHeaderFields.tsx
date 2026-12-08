import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import type { LotDetailView } from '../../api';

export function LotHeaderFields({ lot }: { readonly lot: LotDetailView }) {
  const { t } = useTranslation();
  const supplierEmpty = lot.supplierLotNo === null || lot.supplierLotNo === '';
  return (
    <DetailSection title={t('detail.identity')}>
      <DetailProperty label={t('inventory.lots.number')}>
        <span dir="ltr" className="font-mono">
          {lot.number}
        </span>
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.item')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(lot.itemId)}
        </span>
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
        <span dir="ltr" className="font-mono">
          {lot.statusCode}
        </span>
      </DetailProperty>
      <DetailProperty label={t('inventory.lots.qtyOnHand')}>{formatDecimal(lot.qtyOnHand)}</DetailProperty>
      <DetailProperty label={t('inventory.lots.unit')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(lot.unitId)}
        </span>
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
      <DetailProperty label={t('inventory.lot.grnLine')} empty={lot.grnLineId === null}>
        {lot.grnLineId === null ? (
          <EmptyValue />
        ) : (
          <span dir="ltr" className="font-mono">
            {formatInteger(lot.grnLineId)}
          </span>
        )}
      </DetailProperty>
    </DetailSection>
  );
}
