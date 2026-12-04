import { formatInteger } from '@shahyar/lib';
import { DecimalField, IntegerField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { AllocationDraft } from './allocationDraft';

export function AllocationLineFields({
  draft,
  index,
  onChange,
  onRemove,
}: {
  readonly draft: AllocationDraft;
  readonly index: number;
  readonly onChange: (next: AllocationDraft) => void;
  readonly onRemove: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-2 rounded-md border border-border p-3">
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={onRemove}>
          {t('inventory.allocation.remove')}
        </Button>
      </div>
      <IntegerField
        id={`alloc-lot-${formatInteger(draft.materialRequestLineId)}-${formatInteger(index)}`}
        label={t('inventory.allocation.lotId')}
        required
        value={draft.lotId}
        onChange={(lotId) => {
          onChange({ ...draft, lotId });
        }}
      />
      <IntegerField
        id={`alloc-ctr-${formatInteger(draft.materialRequestLineId)}-${formatInteger(index)}`}
        label={t('inventory.allocation.container')}
        value={draft.containerId}
        onChange={(containerId) => {
          onChange({ ...draft, containerId });
        }}
      />
      <DecimalField
        id={`alloc-qty-${formatInteger(draft.materialRequestLineId)}-${formatInteger(index)}`}
        label={t('inventory.allocation.qty')}
        kind="quantity"
        required
        value={draft.qty}
        onChange={(qty) => {
          onChange({ ...draft, qty });
        }}
      />
      <LookupSelect
        id={`alloc-reason-${formatInteger(draft.materialRequestLineId)}-${formatInteger(index)}`}
        label={t('inventory.allocation.nonFefoReason')}
        typeCode="reasons"
        value={draft.nonFefoReasonCode}
        onChange={(nonFefoReasonCode) => {
          onChange({ ...draft, nonFefoReasonCode });
        }}
      />
    </div>
  );
}
