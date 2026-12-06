import { DecimalField } from '@shahyar/form-fields';
import { useCan } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { FgLotPicker } from '../../../../shared/pickers';
import { FINISHED_GOODS_PERMISSIONS } from '../../permissions';
import type { DnLineDraft } from './dnLineDraft';

export function DeliveryNoteLineFields({
  draft,
  index,
  productId,
  onChange,
  onRemove,
}: {
  readonly draft: DnLineDraft;
  readonly index: number;
  readonly productId: string;
  readonly onChange: (next: DnLineDraft) => void;
  readonly onRemove: () => void;
}) {
  const { t } = useTranslation();
  const canOverride = useCan(FINISHED_GOODS_PERMISSIONS.allocationOverride);
  return (
    <div className="grid gap-2 rounded-md border border-border p-3">
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={onRemove}>
          {t('fg.delivery.removeLine')}
        </Button>
      </div>
      <FgLotPicker
        id={`dn-lot-${formatInteger(draft.exitRequestLineId)}-${formatInteger(index)}`}
        label={t('fg.delivery.fgLot')}
        required
        productId={productId}
        value={draft.fgLotId}
        onChange={(fgLotId) => {
          onChange({ ...draft, fgLotId });
        }}
      />
      <DecimalField
        id={`dn-qty-${formatInteger(draft.exitRequestLineId)}-${formatInteger(index)}`}
        label={t('fg.delivery.qty')}
        kind="quantity"
        required
        value={draft.qty}
        onChange={(qty) => {
          onChange({ ...draft, qty });
        }}
      />
      <LookupSelect
        id={`dn-reason-${formatInteger(draft.exitRequestLineId)}-${formatInteger(index)}`}
        label={t('fg.delivery.nonFefoReason')}
        typeCode="reasons"
        value={draft.nonFefoReasonCode}
        disabled={!canOverride}
        onChange={(nonFefoReasonCode) => {
          onChange({ ...draft, nonFefoReasonCode });
        }}
      />
    </div>
  );
}
