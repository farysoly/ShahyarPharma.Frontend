import { problemMessage } from '@shahyar/api';
import { DecimalField, ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formFooterClass, formGridClass } from '../../../../shared/form';
import { entityLabel } from '../../../../shared/labels';
import { useAdjustForecast, type ForecastMatrixCellView, type ForecastMatrixProductView } from '../../api';
import { monthLabel } from '../../monthLabel';
import { qtyDisplay } from '../../qtyDisplay';

export function AdjustForecastDialog({
  open,
  onOpenChange,
  product,
  cell,
  suggestedQty,
  onAdjusted,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly product: ForecastMatrixProductView | null;
  readonly cell: ForecastMatrixCellView | null;
  readonly suggestedQty?: string | null;
  readonly onAdjusted?: (() => void) | undefined;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <AdjustForecastInner
          product={product}
          cell={cell}
          suggestedQty={suggestedQty ?? null}
          onOpenChange={onOpenChange}
          onAdjusted={onAdjusted}
        />
      ) : null}
    </Dialog>
  );
}

function AdjustForecastInner({
  product,
  cell,
  suggestedQty,
  onOpenChange,
  onAdjusted,
}: {
  readonly product: ForecastMatrixProductView | null;
  readonly cell: ForecastMatrixCellView | null;
  readonly suggestedQty: string | null;
  readonly onOpenChange: (open: boolean) => void;
  readonly onAdjusted: (() => void) | undefined;
}) {
  const { t } = useTranslation();
  const adjust = useAdjustForecast();
  const [adjustedQty, setAdjustedQty] = useState(
    suggestedQty ?? cell?.adjustedQty ?? cell?.effectiveQty ?? '',
  );
  const [adjustReason, setAdjustReason] = useState('');
  const blocked = cell === null || cell.isHistory || cell.id === null || cell.rowVersion === null;
  const submit = () => {
    if (cell === null) return;
    if (cell.isHistory || cell.id === null || cell.rowVersion === null) return;
    if (adjustReason.trim() === '') return;
    adjust.mutate(
      {
        forecastId: cell.id,
        rowVersion: cell.rowVersion,
        body: { adjustedQty, adjustReason: adjustReason.trim() },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          if (onAdjusted !== undefined) onAdjusted();
        },
      },
    );
  };
  const title =
    product === null || cell === null
      ? t('planning.adjust')
      : `${t('planning.adjust')} - ${entityLabel(product.productName, product.productCode)} - ${monthLabel(t, cell.year, cell.month)}`;
  return (
    <DialogContent title={title} closeLabel={t('app.close')}>
      {adjust.isError && <Alert variant="destructive">{problemMessage(adjust.error)}</Alert>}
      {cell !== null && (
        <p>
          {t('planning.calculated')}: <span className="num">{qtyDisplay(cell.calculatedQty)}</span>
        </p>
      )}
      <form
        className={formGridClass}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <DecimalField
          id="pln-adj-qty"
          label={t('planning.adjusted')}
          kind="quantity"
          value={adjustedQty}
          onChange={setAdjustedQty}
          required
          disabled={blocked}
        />
        <ReasonField
          id="pln-adj-reason"
          label={t('planning.adjustReason')}
          value={adjustReason}
          onChange={setAdjustReason}
          required
          disabled={blocked}
        />
        <div className={formFooterClass}>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('planning.cancel')}
          </Button>
          <Button type="submit" disabled={adjust.isPending || blocked || adjustReason.trim() === ''}>
            {t('planning.save')}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
