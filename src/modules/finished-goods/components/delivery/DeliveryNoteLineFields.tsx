import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { DecimalField } from '@shahyar/form-fields';
import { useCan } from '@shahyar/gmp';
import { LookupSelect } from '@shahyar/reference';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { skippedEarlierLot } from '../../../../shared/fefo';
import { toIdValue } from '../../../../shared/ids';
import { FgLotPicker } from '../../../../shared/pickers';
import type { FgAllocationCandidateView } from '../../api';
import { FINISHED_GOODS_PERMISSIONS } from '../../permissions';
import type { DnLineDraft } from './dnLineDraft';
import { MissingExpiryBadge } from './MissingExpiryBadge';

export function DeliveryNoteLineFields({
  draft,
  index,
  productId,
  selectedLotIds,
  candidates,
  forceReason,
  onChange,
  onRemove,
}: {
  readonly draft: DnLineDraft;
  readonly index: number;
  readonly productId: string;
  readonly selectedLotIds: readonly number[];
  readonly candidates: readonly FgAllocationCandidateView[] | undefined;
  readonly forceReason: boolean;
  readonly onChange: (next: DnLineDraft) => void;
  readonly onRemove: () => void;
}) {
  const { t } = useTranslation();
  const canOverride = useCan(FINISHED_GOODS_PERMISSIONS.allocationOverride);
  const eligible =
    candidates === undefined
      ? []
      : candidates
          .filter((c) => c.meetsMinShelfLife)
          .map((c) => ({ id: c.fgLotId, expiryDate: c.expiryDate }));
  const isNonFefo = candidates !== undefined && skippedEarlierLot(eligible, selectedLotIds);
  const showReason = isNonFefo || forceReason || draft.nonFefoReasonCode.trim() !== '';
  const selectedLotId = parseIntegerText(draft.fgLotId);
  const selectedCandidate =
    candidates === undefined || selectedLotId === null
      ? undefined
      : candidates.find((c) => c.fgLotId === selectedLotId);
  return (
    <div className="grid gap-2 rounded-md border border-border p-3">
      {candidates === undefined ? (
        <p className="text-sm text-muted-foreground">{t('fg.delivery.getProposalFirst')}</p>
      ) : null}
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={onRemove}>
          {t('fg.delivery.removeLine')}
        </Button>
      </div>
      {selectedCandidate?.expiryDate === null ? <MissingExpiryBadge /> : null}
      {selectedCandidate !== undefined && selectedCandidate.remainingShelfLifeDays !== null ? (
        <p className="text-sm">
          {t('fg.delivery.daysToExpiry')}: {formatInteger(selectedCandidate.remainingShelfLifeDays)}
        </p>
      ) : null}
      <FgLotPicker
        id={`dn-lot-${toIdValue(draft.exitRequestLineId)}-${toIdValue(index)}`}
        label={t('fg.delivery.fgLot')}
        required
        productId={productId}
        value={draft.fgLotId}
        onChange={(fgLotId) => {
          const previous = parseIntegerText(draft.fgLotId);
          const nextId = parseIntegerText(fgLotId);
          const others = selectedLotIds.filter((id) => id !== previous);
          const nextSelected = nextId === null ? others : [...others, nextId];
          const skip = candidates !== undefined && skippedEarlierLot(eligible, nextSelected);
          onChange({
            ...draft,
            fgLotId,
            nonFefoReasonCode: candidates === undefined || skip || forceReason ? draft.nonFefoReasonCode : '',
          });
        }}
      />
      <DecimalField
        id={`dn-qty-${toIdValue(draft.exitRequestLineId)}-${toIdValue(index)}`}
        label={t('fg.delivery.qty')}
        kind="quantity"
        required
        value={draft.qty}
        onChange={(qty) => {
          onChange({ ...draft, qty });
        }}
      />
      {showReason ? (
        <LookupSelect
          id={`dn-reason-${toIdValue(draft.exitRequestLineId)}-${toIdValue(index)}`}
          label={t('fg.delivery.nonFefoReason')}
          typeCode="reasons"
          value={draft.nonFefoReasonCode}
          disabled={!canOverride}
          onChange={(nonFefoReasonCode) => {
            onChange({ ...draft, nonFefoReasonCode });
          }}
        />
      ) : null}
    </div>
  );
}
