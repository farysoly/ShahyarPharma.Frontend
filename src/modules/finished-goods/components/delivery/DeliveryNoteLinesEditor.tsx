import { isApiError, problemMessage } from '@shahyar/api';
import { formatDecimal, parseIntegerText } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField, resolveChangeReason } from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { entityLabel } from '../../../../shared/labels';
import {
  useSaveDeliveryNoteLines,
  type AllocateDeliveryNoteResult,
  type DeliveryNoteDetail,
  type ExitRequestDetail,
} from '../../api';
import { emptyToNull, requiredInteger } from '../../formText';
import { DeliveryNoteLineFields } from './DeliveryNoteLineFields';
import { emptyDnLine, type DnLineDraft } from './dnLineDraft';

function fromNote(note: DeliveryNoteDetail): DnLineDraft[] {
  return note.lines
    .filter((line) => !line.isCancelled)
    .map((line) => ({
      exitRequestLineId: line.exitRequestLineId,
      fgLotId: String(line.fgLotId),
      qty: line.qty,
      nonFefoReasonCode: line.nonFefoReasonCode ?? '',
    }));
}

function fromProposal(proposal: AllocateDeliveryNoteResult): DnLineDraft[] {
  return proposal.lines.flatMap((line) =>
    line.proposed.map((item) => ({
      exitRequestLineId: line.exitRequestLineId,
      fgLotId: String(item.fgLotId),
      qty: item.qty,
      nonFefoReasonCode: '',
    })),
  );
}

function candidatesForLine(
  proposal: AllocateDeliveryNoteResult | undefined,
  exitRequestLineId: number,
) {
  if (proposal === undefined) {
    return undefined;
  }
  return proposal.lines.find((row) => row.exitRequestLineId === exitRequestLineId)?.candidates ?? [];
}

export function DeliveryNoteLinesEditor({
  note,
  request,
  proposal,
  dispatchDate,
  onSaved,
}: {
  readonly note: DeliveryNoteDetail;
  readonly request: ExitRequestDetail | undefined;
  readonly proposal: AllocateDeliveryNoteResult | undefined;
  readonly dispatchDate: string;
  readonly onSaved: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveDeliveryNoteLines();
  const [drafts, setDrafts] = useState<DnLineDraft[]>(() => fromNote(note));
  const [changeReason, setChangeReason] = useState('');
  const isFirstSave = note.lines.every((line) => line.isCancelled);
  const needsReason =
    save.isError &&
    isApiError(save.error) &&
    save.error.code === 'finished_goods.delivery.non_fefo_reason_required';
  const erLines = request?.lines ?? [];
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {save.isError && <Alert variant="destructive">{problemMessage(save.error)}</Alert>}
      {needsReason && <Alert variant="warning">{t('fg.delivery.nonFefoRequired')}</Alert>}
      {erLines.map((line) => (
        <div key={line.id} className="grid gap-2 rounded-md border border-border p-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{entityLabel(line.productName)}</span>
            <span>
              {t('fg.delivery.requiredQty')}: {formatDecimal(line.qty)}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setDrafts((rows) => [...rows, emptyDnLine(line.id)]);
              }}
            >
              {t('fg.delivery.addLine')}
            </Button>
          </div>
          {drafts
            .map((draft, index) => ({ draft, index }))
            .filter(({ draft }) => draft.exitRequestLineId === line.id)
            .map(({ draft, index }) => (
              <DeliveryNoteLineFields
                key={`${toIdValue(line.id)}-${toIdValue(index)}`}
                draft={draft}
                index={index}
                productId={toIdValue(line.productId)}
                selectedLotIds={drafts
                  .filter((row) => row.exitRequestLineId === line.id)
                  .map((row) => parseIntegerText(row.fgLotId))
                  .filter((id): id is number => id !== null)}
                candidates={candidatesForLine(proposal, line.id)}
                forceReason={needsReason}
                onChange={(next) => {
                  setDrafts((rows) => rows.map((row, i) => (i === index ? next : row)));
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
          id="dn-reason"
          label={t('fg.delivery.changeReason')}
          value={changeReason}
          onChange={setChangeReason}
        />
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {proposal !== undefined && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDrafts(fromProposal(proposal));
            }}
          >
            {t('fg.delivery.applyProposal')}
          </Button>
        )}
        <Button
          type="button"
          disabled={save.isPending}
          onClick={() => {
            save.mutate(
              {
                id: note.id,
                rowVersion: note.rowVersion,
                body: {
                  dispatchDate,
                  changeReason: resolveChangeReason(changeReason),
                  lines: drafts.map((d, i) => ({
                    lineNo: i + 1,
                    exitRequestLineId: d.exitRequestLineId,
                    fgLotId: requiredInteger(d.fgLotId),
                    qty: d.qty.trim(),
                    nonFefoReasonCode: emptyToNull(d.nonFefoReasonCode),
                  })),
                },
              },
              { onSuccess: onSaved },
            );
          }}
        >
          {t('fg.delivery.saveLines')}
        </Button>
      </div>
    </section>
  );
}
