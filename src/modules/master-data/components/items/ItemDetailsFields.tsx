import { ProvenanceHint } from '@shahyar/compliance';
import { formatDecimal, formatInteger } from '@shahyar/lib';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { ItemDetailView } from '../../api';
import { ITEM_ENTITY } from '../../permissions';

function Row({
  label,
  field,
  children,
}: {
  readonly label: string;
  readonly field: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2">
        {children}
        <ProvenanceHint entityType={ITEM_ENTITY} field={field} />
      </dd>
    </div>
  );
}

export function ItemDetailsFields({ item }: { readonly item: ItemDetailView }) {
  const { t } = useTranslation();
  const dash = '—';
  return (
    <dl className="grid gap-2 text-sm">
      <Row label={t('masterData.item.type')} field="itemTypeCode">
        <span dir="ltr" className="font-mono">
          {item.itemTypeCode ?? dash}
        </span>
      </Row>
      <Row label={t('masterData.item.baseUnit')} field="baseUnitId">
        <span dir="ltr" className="font-mono">
          {item.baseUnitId === null ? dash : formatInteger(item.baseUnitId)}
        </span>
      </Row>
      <Row label={t('masterData.item.materialState')} field="materialStateCode">
        <span dir="ltr" className="font-mono">
          {item.materialStateCode ?? dash}
        </span>
      </Row>
      <Row label={t('masterData.item.storageCondition')} field="storageConditionCode">
        <span dir="ltr" className="font-mono">
          {item.storageConditionCode ?? dash}
        </span>
      </Row>
      <Row label={t('masterData.item.flags')} field="flags">
        <span dir="ltr" className="font-mono">
          {item.flags.length === 0 ? dash : item.flags.join(', ')}
        </span>
      </Row>
      <Row label={t('masterData.item.shelfLifeMonths')} field="shelfLifeMonths">
        {item.shelfLifeMonths === null ? dash : formatInteger(item.shelfLifeMonths)}
      </Row>
      <Row label={t('masterData.item.retestMonths')} field="retestMonths">
        {item.retestMonths === null ? dash : formatInteger(item.retestMonths)}
      </Row>
      <Row label={t('masterData.item.safetyStock')} field="safetyStock">
        {item.safetyStock === null ? dash : formatDecimal(item.safetyStock)}
      </Row>
      <Row label={t('masterData.item.leadTimeDays')} field="leadTimeDays">
        {item.leadTimeDays === null ? dash : formatInteger(item.leadTimeDays)}
      </Row>
      <Row label={t('masterData.item.moq')} field="moq">
        {item.moq === null ? dash : formatDecimal(item.moq)}
      </Row>
    </dl>
  );
}
