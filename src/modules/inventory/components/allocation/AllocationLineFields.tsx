import { formatDecimal, parseIntegerText } from '@shahyar/lib';
import { DecimalField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { skippedEarlierLot } from '../../../../shared/fefo';
import { toIdValue } from '../../../../shared/ids';
import { ContainerPicker, LotPicker } from '../../../../shared/pickers';
import type { AllocationDraft } from './allocationDraft';

export function AllocationLineFields({
  draft,
  index,
  itemId,
  selectedLotIds,
  lotAssayPct,
  eligibleLots,
  forceReason,
  onChange,
  onRemove,
}: {
  readonly draft: AllocationDraft;
  readonly index: number;
  readonly itemId: string;
  readonly selectedLotIds: readonly number[];
  readonly lotAssayPct: string | null;
  readonly eligibleLots: ReadonlyArray<{ id: number; expiryDate: string | null }> | null;
  readonly forceReason: boolean;
  readonly onChange: (next: AllocationDraft) => void;
  readonly onRemove: () => void;
}) {
  const { t } = useTranslation();
  const selectedLotId = parseIntegerText(draft.lotId);
  const isNonFefo = eligibleLots !== null && skippedEarlierLot(eligibleLots, selectedLotIds);
  const showReason = isNonFefo || forceReason || draft.nonFefoReasonCode.trim() !== '';
  const lotNotAvailable =
    eligibleLots !== null &&
    selectedLotId !== null &&
    !eligibleLots.some((lot) => lot.id === selectedLotId);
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
          const previous = parseIntegerText(draft.lotId);
          const nextId = parseIntegerText(lotId);
          const others = selectedLotIds.filter((id) => id !== previous);
          const nextSelected = nextId === null ? others : [...others, nextId];
          const skip = eligibleLots !== null && skippedEarlierLot(eligibleLots, nextSelected);
          onChange({
            ...draft,
            lotId,
            containerId: '',
            nonFefoReasonCode: eligibleLots === null || skip || forceReason ? draft.nonFefoReasonCode : '',
          });
        }}
      />
      {lotNotAvailable ? (
        <Alert variant="warning">{t('inventory.allocation.lotNotAvailable')}</Alert>
      ) : null}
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
      {showReason ? (
        <LookupSelect
          id={`alloc-reason-${toIdValue(draft.materialRequestLineId)}-${toIdValue(index)}`}
          label={t('inventory.allocation.nonFefoReason')}
          typeCode="reasons"
          value={draft.nonFefoReasonCode}
          onChange={(nonFefoReasonCode) => {
            onChange({ ...draft, nonFefoReasonCode });
          }}
        />
      ) : null}
    </div>
  );
}
