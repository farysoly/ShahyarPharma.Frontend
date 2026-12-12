import { isApiError, problemMessage } from '@shahyar/api';
import { useCan } from '@shahyar/gmp';
import { formatDecimal } from '@shahyar/lib';
import { Alert, Badge, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField, resolveChangeReason } from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { useEntityLabels } from '../../../../shared/pickers';
import {
  useSaveAllocations,
  type AllocationInput,
  type FefoProposalLineView,
  type FefoProposalView,
  type MaterialRequestView,
} from '../../api';
import { emptyToNull, optionalInteger, requiredInteger } from '../../formText';
import { INVENTORY_PERMISSIONS } from '../../permissions';
import { AssayAdjustedBadge } from './AssayAdjustedBadge';
import { AllocationLineFields } from './AllocationLineFields';
import { AllocationReadOnlyList } from './AllocationReadOnlyList';
import { emptyAllocationDraft, mergeDrafts, type AllocationDraft } from './allocationDraft';

function toInputs(drafts: AllocationDraft[]): AllocationInput[] {
  return drafts.map((d) => ({
    materialRequestLineId: d.materialRequestLineId,
    lotId: requiredInteger(d.lotId),
    containerId: optionalInteger(d.containerId),
    qty: d.qty.trim(),
    nonFefoReasonCode: emptyToNull(d.nonFefoReasonCode),
  }));
}

export function AllocationEditor({
  request,
  initialProposal,
  fefoLines,
  isDraft,
  onSaved,
}: {
  readonly request: MaterialRequestView;
  readonly initialProposal: FefoProposalView | null;
  readonly fefoLines: readonly FefoProposalLineView[] | null;
  readonly isDraft: boolean;
  readonly onSaved: () => void;
}) {
  const { t } = useTranslation();
  const { itemLabel, itemLabelsPending } = useEntityLabels({
    itemIds: request.lines.map((line) => line.itemId),
  });
  const save = useSaveAllocations();
  const canOverride = useCan(INVENTORY_PERMISSIONS.allocationOverride);
  const [drafts, setDrafts] = useState<AllocationDraft[]>(() => mergeDrafts(request, initialProposal));
  const [changeReason, setChangeReason] = useState('');
  const isFirstSave = request.lines.every((line) => line.allocations.length === 0);
  const needsOverride = drafts.some((d) => d.nonFefoReasonCode.trim() !== '');
  const needsReason =
    save.isError &&
    isApiError(save.error) &&
    save.error.code === 'inventory.allocation.non_fefo_reason_required';
  const incompleteLines = request.lines.filter((line) => line.isAllocationComplete === false);
  const showIncompleteSaved =
    isDraft &&
    request.lines.some((line) => line.allocations.length > 0) &&
    incompleteLines.length > 0;
  const replaceAt = (index: number, next: AllocationDraft) => {
    setDrafts((rows) => rows.map((row, i) => (i === index ? next : row)));
  };
  if (!isDraft) {
    return <AllocationReadOnlyList request={request} />;
  }
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {save.isError && <Alert variant="destructive">{problemMessage(save.error)}</Alert>}
      {needsReason && <Alert variant="warning">{t('inventory.allocation.nonFefoRequired')}</Alert>}
      {showIncompleteSaved ? (
        <Alert variant="warning">
          <div className="grid gap-1">
            <span>{t('inventory.allocation.incompleteSaved')}</span>
            <ul className="grid gap-1">
              {incompleteLines.map((line) => (
                <li key={line.id}>
                  {t('inventory.allocation.lineIncompleteItem', {
                    item: itemLabel(line.itemId),
                    allocated: formatDecimal(
                      line.isAssayAdjusted ? (line.assayAdjustedQty ?? line.allocatedQty) : line.allocatedQty,
                    ),
                    required: formatDecimal(line.requiredQty),
                  })}
                </li>
              ))}
            </ul>
          </div>
        </Alert>
      ) : null}
      {request.lines.map((line) => (
        <div key={line.id} className="grid gap-2 rounded-md border border-border p-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{itemLabelsPending ? '…' : itemLabel(line.itemId)}</span>
            <span>
              {t('inventory.allocation.requiredQty')}: {formatDecimal(line.requiredQty)}
            </span>
            <span>
              {t('inventory.allocation.targetQty')}:{' '}
              {formatDecimal(line.assayAdjustedQty ?? line.requiredQty)}
            </span>
            <span>
              {t('inventory.allocation.allocatedQty')}: {formatDecimal(line.allocatedQty)}
            </span>
            <AssayAdjustedBadge line={line} />
            {line.isAllocationComplete === true ? (
              <Badge variant="success">{t('inventory.allocation.lineComplete')}</Badge>
            ) : line.isAllocationComplete === false ? (
              <Badge variant="warning">{t('inventory.allocation.lineIncomplete')}</Badge>
            ) : null}
            {line.isAssayAdjusted && line.referenceAssayPct !== null ? (
              <span>
                {t('inventory.assay.referencePct')}: {formatDecimal(line.referenceAssayPct)}
              </span>
            ) : null}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setDrafts((rows) => [...rows, emptyAllocationDraft(line.id)]);
              }}
            >
              {t('inventory.allocation.add')}
            </Button>
          </div>
          {drafts
            .map((draft, index) => ({ draft, index }))
            .filter(({ draft }) => draft.materialRequestLineId === line.id)
            .map(({ draft, index }) => (
              <AllocationLineFields
                key={`${toIdValue(line.id)}-${toIdValue(index)}`}
                draft={draft}
                index={index}
                itemId={toIdValue(line.itemId)}
                selectedLotIds={drafts
                  .filter((row) => row.materialRequestLineId === line.id)
                  .map((row) => optionalInteger(row.lotId))
                  .filter((id): id is number => id !== null)}
                lotAssayPct={
                  line.allocations.find((a) => toIdValue(a.lotId) === draft.lotId)?.lotAssayPct ?? null
                }
                eligibleLots={
                  fefoLines
                    ?.find((fefoLine) => fefoLine.materialRequestLineId === line.id)
                    ?.eligibleLots.map((lot) => ({ id: lot.lotId, expiryDate: lot.expiryDate })) ?? null
                }
                forceReason={needsReason}
                onChange={(next) => {
                  replaceAt(index, next);
                }}
                onRemove={() => {
                  setDrafts((rows) => rows.filter((_, i) => i !== index));
                }}
              />
            ))}
        </div>
      ))}
      {isFirstSave ? null : (
        <ChangeReasonField
          id="alloc-reason"
          label={t('inventory.allocation.changeReason')}
          value={changeReason}
          onChange={setChangeReason}
        />
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {needsOverride && !canOverride && (
          <Alert variant="warning">{t('inventory.allocation.overrideRequired')}</Alert>
        )}
        <Button
          type="button"
          disabled={save.isPending || (needsOverride && !canOverride)}
          onClick={() => {
            save.mutate(
              {
                id: request.id,
                rowVersion: request.rowVersion,
                body: {
                  allocations: toInputs(drafts),
                  changeReason: resolveChangeReason(changeReason),
                },
              },
              { onSuccess: onSaved },
            );
          }}
        >
          {t('inventory.allocation.save')}
        </Button>
      </div>
    </section>
  );
}
