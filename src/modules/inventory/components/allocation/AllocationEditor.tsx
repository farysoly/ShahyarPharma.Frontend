import { isApiError, problemMessage } from '@shahyar/api';
import { useCan } from '@shahyar/gmp';
import { formatDecimal } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField } from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { useEntityLabels } from '../../../../shared/pickers';
import {
  useSaveAllocations,
  type AllocationInput,
  type FefoProposalView,
  type MaterialRequestView,
} from '../../api';
import { emptyToNull, optionalInteger, requiredInteger } from '../../formText';
import { INVENTORY_PERMISSIONS } from '../../permissions';
import { AssayAdjustedBadge } from './AssayAdjustedBadge';
import { AllocationLineFields } from './AllocationLineFields';
import { emptyAllocationDraft, type AllocationDraft } from './allocationDraft';

function fromRequest(request: MaterialRequestView): AllocationDraft[] {
  return request.lines.flatMap((line) =>
    line.allocations.length === 0
      ? []
      : line.allocations.map((alloc) => ({
          materialRequestLineId: line.id,
          lotId: String(alloc.lotId),
          containerId: alloc.containerId === null ? '' : String(alloc.containerId),
          qty: alloc.qty,
          nonFefoReasonCode: alloc.nonFefoReasonCode ?? '',
        })),
  );
}

function fromProposal(proposal: FefoProposalView): AllocationDraft[] {
  return proposal.lines.flatMap((line) =>
    line.proposals.map((item) => ({
      materialRequestLineId: line.materialRequestLineId,
      lotId: String(item.lotId),
      containerId: item.containerId === null ? '' : String(item.containerId),
      qty: item.qty,
      nonFefoReasonCode: '',
    })),
  );
}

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
  proposal,
  onSaved,
}: {
  readonly request: MaterialRequestView;
  readonly proposal: FefoProposalView | undefined;
  readonly onSaved: () => void;
}) {
  const { t } = useTranslation();
  const { itemLabel } = useEntityLabels({ itemIds: request.lines.map((line) => line.itemId) });
  const save = useSaveAllocations();
  const canOverride = useCan(INVENTORY_PERMISSIONS.allocationOverride);
  const [drafts, setDrafts] = useState<AllocationDraft[]>(() => fromRequest(request));
  const [changeReason, setChangeReason] = useState('');
  const needsOverride = drafts.some((d) => d.nonFefoReasonCode.trim() !== '');
  const needsReason =
    save.isError &&
    isApiError(save.error) &&
    save.error.code === 'inventory.allocation.non_fefo_reason_required';
  const replaceAt = (index: number, next: AllocationDraft) => {
    setDrafts((rows) => rows.map((row, i) => (i === index ? next : row)));
  };
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {save.isError && <Alert variant="destructive">{problemMessage(save.error)}</Alert>}
      {needsReason && <Alert variant="warning">{t('inventory.allocation.nonFefoRequired')}</Alert>}
      {request.lines.map((line) => (
        <div key={line.id} className="grid gap-2 rounded-md border border-border p-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{itemLabel(line.itemId)}</span>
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
                lotAssayPct={
                  line.allocations.find((a) => toIdValue(a.lotId) === draft.lotId)?.lotAssayPct ?? null
                }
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
      <ChangeReasonField
        id="alloc-reason"
        label={t('inventory.allocation.changeReason')}
        value={changeReason}
        onChange={setChangeReason}
      />
      <div className="flex flex-wrap justify-end gap-2">
        {proposal !== undefined && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDrafts(fromProposal(proposal));
            }}
          >
            {t('inventory.allocation.applyProposal')}
          </Button>
        )}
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
                  changeReason: emptyToNull(changeReason),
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
