import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { entityLabel } from '../../../../shared/labels';
import { useUnitName } from '../../../../shared/pickers';
import type { BomDetailView } from '../../api';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';

export function BomHeaderFields({ bom }: { readonly bom: BomDetailView }) {
  const { t } = useTranslation();
  const { nameById, nameByCode } = useUnitName();
  const fromId = bom.unitId === null ? '' : nameById(bom.unitId);
  const fromCode = nameByCode(bom.unitCode);
  const unitLabel = fromId !== '' ? fromId : fromCode === '' ? (bom.unitCode ?? null) : fromCode;
  const qty = bom.baseQuantity === null ? null : formatDecimal(bom.baseQuantity);
  const itemLabel = entityLabel(bom.itemName, bom.itemCode);
  const effective = bom.effectiveFrom === null ? null : formatJalaliDate(bom.effectiveFrom);
  return (
    <DetailSection title={t('masterData.bom.section.identity')}>
      <DetailProperty label={t('masterData.bom.item')}>{itemLabel}</DetailProperty>
      <DetailProperty label={t('masterData.version')}>{formatInteger(bom.version)}</DetailProperty>
      <DetailProperty label={t('masterData.bom.baseQuantity')} empty={qty === null}>
        {qty === null ? (
          <EmptyValue />
        ) : (
          <span>
            {qty}
            {unitLabel === null ? null : ` ${unitLabel}`}
          </span>
        )}
      </DetailProperty>
      <DetailProperty label={t('masterData.bom.effectiveFrom')} empty={effective === null}>
        {effective ?? <EmptyValue />}
      </DetailProperty>
    </DetailSection>
  );
}
