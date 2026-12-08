import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { usePickerUnits } from '../../../../shared/pickers';
import type { BomDetailView } from '../../api';
import { BOM_ENTITY } from '../../permissions';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';

export function BomHeaderFields({ bom }: { readonly bom: BomDetailView }) {
  const { t } = useTranslation();
  const units = usePickerUnits();
  const unit = useMemo(() => units.data?.items.find((u) => u.id === bom.unitId), [bom.unitId, units.data]);
  const unitLabel = unit === undefined ? (bom.unitCode ?? null) : `${unit.nameFa} (${unit.code})`;
  const qty = bom.baseQuantity === null ? null : formatDecimal(bom.baseQuantity);
  const itemLabel =
    bom.itemCode === null || bom.itemCode === '' ? bom.itemName : `${bom.itemCode} — ${bom.itemName}`;
  const effective = bom.effectiveFrom === null ? null : formatJalaliDate(bom.effectiveFrom);
  return (
    <DetailSection title={t('masterData.bom.section.identity')}>
      <DetailProperty label={t('masterData.bom.item')} field="itemId" entityType={BOM_ENTITY}>
        {itemLabel}
      </DetailProperty>
      <DetailProperty label={t('masterData.version')} field="version" entityType={BOM_ENTITY}>
        {formatInteger(bom.version)}
      </DetailProperty>
      <DetailProperty
        label={t('masterData.bom.baseQuantity')}
        field="baseQuantity"
        entityType={BOM_ENTITY}
        empty={qty === null}
      >
        {qty === null ? (
          <EmptyValue />
        ) : (
          <span>
            {qty}
            {unitLabel === null ? null : ` ${unitLabel}`}
          </span>
        )}
      </DetailProperty>
      <DetailProperty
        label={t('masterData.bom.effectiveFrom')}
        field="effectiveFrom"
        entityType={BOM_ENTITY}
        empty={effective === null}
      >
        {effective ?? <EmptyValue />}
      </DetailProperty>
    </DetailSection>
  );
}
