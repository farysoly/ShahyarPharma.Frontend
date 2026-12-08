import { formatDecimal, formatInteger } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { Badge } from '@shahyar/ui';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { usePickerUnits } from '../../../../shared/pickers';
import type { ItemDetailView } from '../../api';
import { ITEM_ENTITY } from '../../permissions';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';

function textOrEmpty(value: string | null | undefined): { empty: boolean; text: string } {
  if (value === null || value === undefined || value.trim() === '') return { empty: true, text: '' };
  return { empty: false, text: value };
}

export function ItemDetailsFields({ item }: { readonly item: ItemDetailView }) {
  const { t } = useTranslation();
  const itemTypeLabel = useLookupLabels('itemTypes');
  const materialLabel = useLookupLabels('materialStates');
  const storageLabel = useLookupLabels('storageConditions');
  const flagLabel = useLookupLabels('itemFlags');
  const units = usePickerUnits();
  const unit = useMemo(
    () => units.data?.items.find((u) => u.id === item.baseUnitId),
    [item.baseUnitId, units.data],
  );
  const unitText = unit === undefined ? null : `${unit.nameFa} (${unit.code})`;
  const itemType = textOrEmpty(item.itemTypeCode === null ? null : itemTypeLabel(item.itemTypeCode));
  const material = textOrEmpty(
    item.materialStateCode === null ? null : materialLabel(item.materialStateCode),
  );
  const storage = textOrEmpty(
    item.storageConditionCode === null ? null : storageLabel(item.storageConditionCode),
  );
  const shelf = item.shelfLifeMonths === null ? null : formatInteger(item.shelfLifeMonths);
  const retest = item.retestMonths === null ? null : formatInteger(item.retestMonths);
  const lead = item.leadTimeDays === null ? null : formatInteger(item.leadTimeDays);
  const unitSuffix = unit === undefined ? '' : ` ${unit.nameFa}`;
  const safety = item.safetyStock === null ? null : `${formatDecimal(item.safetyStock)}${unitSuffix}`;
  const moq = item.moq === null ? null : `${formatDecimal(item.moq)}${unitSuffix}`;
  return (
    <div className="grid gap-5">
      <DetailSection title={t('masterData.item.section.identity')}>
        <DetailProperty
          label={t('masterData.item.type')}
          field="itemTypeCode"
          entityType={ITEM_ENTITY}
          empty={itemType.empty}
        >
          {itemType.empty ? <EmptyValue /> : itemType.text}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.item.baseUnit')}
          field="baseUnitId"
          entityType={ITEM_ENTITY}
          empty={unitText === null}
        >
          {unitText ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.item.materialState')}
          field="materialStateCode"
          entityType={ITEM_ENTITY}
          empty={material.empty}
        >
          {material.empty ? <EmptyValue /> : material.text}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.item.storageCondition')}
          field="storageConditionCode"
          entityType={ITEM_ENTITY}
          empty={storage.empty}
        >
          {storage.empty ? <EmptyValue /> : storage.text}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.item.flags')}
          field="flags"
          entityType={ITEM_ENTITY}
          empty={item.flags.length === 0}
          wide
        >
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
        <DetailProperty
          label={t('masterData.item.shelfLifeMonths')}
          field="shelfLifeMonths"
          entityType={ITEM_ENTITY}
          empty={shelf === null}
        >
          {shelf ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.item.retestMonths')}
          field="retestMonths"
          entityType={ITEM_ENTITY}
          empty={retest === null}
        >
          {retest ?? <EmptyValue />}
        </DetailProperty>
      </DetailSection>
      <DetailSection title={t('masterData.item.section.supply')}>
        <DetailProperty
          label={t('masterData.item.leadTimeDays')}
          field="leadTimeDays"
          entityType={ITEM_ENTITY}
          empty={lead === null}
        >
          {lead ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.item.safetyStock')}
          field="safetyStock"
          entityType={ITEM_ENTITY}
          empty={safety === null}
        >
          {safety ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.item.moq')}
          field="moq"
          entityType={ITEM_ENTITY}
          empty={moq === null}
          wide
        >
          {moq ?? <EmptyValue />}
        </DetailProperty>
      </DetailSection>
    </div>
  );
}
