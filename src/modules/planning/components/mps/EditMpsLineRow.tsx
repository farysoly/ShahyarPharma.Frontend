import { DecimalField, IntegerField } from '@shahyar/form-fields';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField } from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { entityLabel } from '../../../../shared/labels';
import type { MpsLineView, MpsProductView } from '../../api';
import { monthLabel } from '../../monthLabel';
import { wholeQtyDisplay } from '../../qtyDisplay';

export function EditMpsLineRow({
  product,
  cell,
  firmBatches,
  firmChangeReason,
  openingStock,
  isOpeningMonth,
  onFirmBatches,
  onFirmChangeReason,
  onOpeningStock,
}: {
  readonly product: MpsProductView;
  readonly cell: MpsLineView;
  readonly firmBatches: string;
  readonly firmChangeReason: string;
  readonly openingStock: string;
  readonly isOpeningMonth: boolean;
  readonly onFirmBatches: (value: string) => void;
  readonly onFirmChangeReason: (value: string) => void;
  readonly onOpeningStock: (value: string) => void;
}) {
  const { t } = useTranslation();
  const firmNum = parseIntegerText(firmBatches);
  const firmDiffers = firmNum !== null && firmNum !== cell.plannedBatches;
  const reasonError =
    firmDiffers && firmChangeReason.trim() === '' ? t('error:planning.mps.firm_reason_required') : undefined;
  return (
    <div className="grid gap-3 border border-border p-3">
      <p className="font-medium">
        {entityLabel(product.productName, product.productCode)}
        <span className="ms-2 text-muted-foreground">{monthLabel(t, cell.year, cell.month)}</span>
      </p>
      <p className="text-xs text-muted-foreground">
        {t('planning.plannedBatches')}: <span className="num">{formatInteger(cell.plannedBatches)}</span>
      </p>
      <IntegerField
        id={`pln-mps-firm-${cell.lineId === null ? '' : toIdValue(cell.lineId)}`}
        label={t('planning.firmBatches')}
        value={firmBatches}
        onChange={onFirmBatches}
        required
      />
      <ChangeReasonField
        id={`pln-mps-firm-reason-${cell.lineId === null ? '' : toIdValue(cell.lineId)}`}
        label={t('planning.firmChangeReason')}
        value={firmChangeReason}
        onChange={onFirmChangeReason}
        required={firmDiffers}
        error={reasonError}
      />
      {isOpeningMonth ? (
        <DecimalField
          id={`pln-mps-open-${cell.lineId === null ? '' : toIdValue(cell.lineId)}`}
          label={t('planning.openingStock')}
          kind="quantity"
          value={openingStock}
          onChange={onOpeningStock}
        />
      ) : (
        <p className="text-xs">
          {t('planning.openingStock')}: <span className="num">{wholeQtyDisplay(cell.openingStock)}</span>
        </p>
      )}
    </div>
  );
}
