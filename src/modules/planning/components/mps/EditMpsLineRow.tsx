import { DecimalField, IntegerField, ReasonField } from '@shahyar/form-fields';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type { MpsLineView, MpsProductView } from '../../api';
import { monthLabel } from '../../monthLabel';
import { qtyDisplay } from '../../qtyDisplay';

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
        <span dir="ltr" className="font-mono">
          {product.productCode}
        </span>
        <span className="ms-2">{product.productName}</span>
        <span className="ms-2 text-muted-foreground">{monthLabel(t, cell.year, cell.month)}</span>
      </p>
      <p className="text-xs text-muted-foreground">
        {t('planning.plannedBatches')}:{' '}
        <span dir="ltr" className="font-mono">
          {cell.plannedBatches}
        </span>
      </p>
      <IntegerField
        id={`pln-mps-firm-${cell.lineId === null ? '' : formatInteger(cell.lineId)}`}
        label={t('planning.firmBatches')}
        value={firmBatches}
        onChange={onFirmBatches}
        required
      />
      <ReasonField
        id={`pln-mps-firm-reason-${cell.lineId === null ? '' : formatInteger(cell.lineId)}`}
        label={t('planning.firmChangeReason')}
        value={firmChangeReason}
        onChange={onFirmChangeReason}
        required={firmDiffers}
        error={reasonError}
      />
      {isOpeningMonth ? (
        <DecimalField
          id={`pln-mps-open-${cell.lineId === null ? '' : formatInteger(cell.lineId)}`}
          label={t('planning.openingStock')}
          kind="quantity"
          value={openingStock}
          onChange={onOpeningStock}
        />
      ) : (
        <p className="text-xs">
          {t('planning.openingStock')}:{' '}
          <span dir="ltr" className="font-mono">
            {qtyDisplay(cell.openingStock)}
          </span>
        </p>
      )}
    </div>
  );
}
