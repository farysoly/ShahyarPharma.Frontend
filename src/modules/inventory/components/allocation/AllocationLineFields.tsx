import { formatDecimal } from '@shahyar/lib';
import { DecimalField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { ContainerPicker, LotPicker } from '../../../../shared/pickers';
import type { AllocationDraft } from './allocationDraft';

export function AllocationLineFields({
  draft,
  index,
  itemId,
  lotAssayPct,
  onChange,
  onRemove,
}: {
  readonly draft: AllocationDraft;
  readonly index: number;
  readonly itemId: string;
  readonly lotAssayPct: string | null;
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
      <LotPicker
        id={`alloc-lot-${toIdValue(draft.materialRequestLineId)}-${toIdValue(index)}`}
        label={t('inventory.allocation.lotId')}
        required
        itemId={itemId}
        value={draft.lotId}
        onChange={(lotId) => {
          onChange({ ...draft, lotId, containerId: '' });
        }}
      />
      {lotAssayPct !== null ? (
        <p className="text-sm text-muted-foreground">
          {t('inventory.assay.lotPct')}: {formatDecimal(lotAssayPct)}
        </p>
      ) : null}
      <ContainerPicker
        id={`alloc-ctr-${toIdValue(draft.materialRequestLineId)}-${toIdValue(index)}`}
        label={t('inventory.allocation.container')}
        lotId={draft.lotId}
        value={draft.containerId}
        onChange={(containerId) => {
          onChange({ ...draft, containerId });
        }}
      />
      <DecimalField
        id={`alloc-qty-${toIdValue(draft.materialRequestLineId)}-${toIdValue(index)}`}
        label={t('inventory.allocation.qty')}
        kind="quantity"
        required
        value={draft.qty}
        onChange={(qty) => {
          onChange({ ...draft, qty });
        }}
      />
      <LookupSelect
        id={`alloc-reason-${toIdValue(draft.materialRequestLineId)}-${toIdValue(index)}`}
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
