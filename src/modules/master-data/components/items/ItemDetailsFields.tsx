import { formatDecimal, formatInteger } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { useUnitName } from '../../../../shared/pickers';
import type { ItemDetailView } from '../../api';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';

function textOrEmpty(value: string | null | undefined): { empty: boolean; text: string } {
  if (value === null || value === undefined || value.trim() === '') return { empty: true, text: '' };
  return { empty: false, text: value };
}

export function ItemDetailsFields({ item }: { readonly item: ItemDetailView }) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const { nameById } = useUnitName();
  const materialLabel = useLookupLabels('materialStates');
  const flagLabel = useLookupLabels('itemFlags');
  const unitName = item.baseUnitId === null ? '' : nameById(item.baseUnitId);
  const unitText = unitName === '' ? null : unitName;
  const itemType = textOrEmpty(
    item.itemTypeCode === null || item.itemTypeCode === '' ? null : label('itemType', item.itemTypeCode),
  );
  const material = textOrEmpty(
    item.materialStateCode === null ? null : materialLabel(item.materialStateCode),
  );
  const storage = textOrEmpty(
    item.storageConditionCode === null || item.storageConditionCode === ''
      ? null
      : label('storage', item.storageConditionCode),
  );
  const shelf = item.shelfLifeMonths === null ? null : formatInteger(item.shelfLifeMonths);
  const retest = item.retestMonths === null ? null : formatInteger(item.retestMonths);
  const lead = item.leadTimeDays === null ? null : formatInteger(item.leadTimeDays);
  const unitSuffix = unitText === null ? '' : ` ${unitText}`;
  const safety = item.safetyStock === null ? null : `${formatDecimal(item.safetyStock)}${unitSuffix}`;
  const moq = item.moq === null ? null : `${formatDecimal(item.moq)}${unitSuffix}`;
  return (
    <div className="grid gap-5">
      <DetailSection title={t('masterData.item.section.identity')}>
        <DetailProperty label={t('masterData.item.type')} empty={itemType.empty}>
          {itemType.empty ? <EmptyValue /> : itemType.text}
        </DetailProperty>
        <DetailProperty label={t('masterData.item.baseUnit')} empty={unitText === null}>
          {unitText ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty label={t('masterData.item.materialState')} empty={material.empty}>
          {material.empty ? <EmptyValue /> : material.text}
        </DetailProperty>
        <DetailProperty label={t('masterData.item.storageCondition')} empty={storage.empty}>
          {storage.empty ? <EmptyValue /> : storage.text}
        </DetailProperty>
        <DetailProperty label={t('masterData.item.flags')} empty={item.flags.length === 0} wide>
          {item.flags.length === 0 ? (
            <EmptyValue />
          ) : (
            item.flags.map((code) => (
              <Badge key={code} variant="secondary">
                {flagLabel(code)}
              </Badge>
            ))
          )}
        </DetailProperty>
      </DetailSection>
      <DetailSection title={t('masterData.item.section.storage')}>
        <DetailProperty label={t('masterData.item.shelfLifeMonths')} empty={shelf === null}>
          {shelf ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty label={t('masterData.item.retestMonths')} empty={retest === null}>
          {retest ?? <EmptyValue />}
        </DetailProperty>
      </DetailSection>
      <DetailSection title={t('masterData.item.section.supply')}>
        <DetailProperty label={t('masterData.item.leadTimeDays')} empty={lead === null}>
          {lead ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty label={t('masterData.item.safetyStock')} empty={safety === null}>
          {safety ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty label={t('masterData.item.moq')} empty={moq === null} wide>
          {moq ?? <EmptyValue />}
        </DetailProperty>
      </DetailSection>
    </div>
  );
}
