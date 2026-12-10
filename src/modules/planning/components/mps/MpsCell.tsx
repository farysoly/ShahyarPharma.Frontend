import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type { MpsLineView } from '../../api';
import { wholeQtyDisplay } from '../../qtyDisplay';

function Line({
  label,
  value,
  highlight,
  title,
}: {
  readonly label: string;
  readonly value: string;
  readonly highlight?: boolean;
  readonly title?: string;
}) {
  return (
    <div className={highlight === true ? 'font-semibold' : ''} {...(title === undefined ? {} : { title })}>
      <span className="text-muted-foreground">{label}: </span>
      <span className="num">{value}</span>
    </div>
  );
}

export function MpsCell({ cell }: { readonly cell: MpsLineView }) {
  const { t } = useTranslation();
  const firmDiffers = cell.firmBatches !== cell.plannedBatches;
  const opening = cell.openingStockIsManual
    ? `${wholeQtyDisplay(cell.openingStock)} (${t('planning.openingStockManual')})`
    : wholeQtyDisplay(cell.openingStock);
  return (
    <div className="grid gap-0.5 px-2 py-1 text-xs">
      <Line label={t('planning.forecast')} value={wholeQtyDisplay(cell.forecast)} />
      <Line label={t('planning.safetyStock')} value={wholeQtyDisplay(cell.safetyStock)} />
      <Line label={t('planning.openingStock')} value={opening} />
      <Line
        label={t('planning.netRequirement')}
        value={wholeQtyDisplay(cell.netRequirement)}
        title={t('planning.mps.formula')}
      />
      <Line label={t('planning.plannedBatches')} value={formatInteger(cell.plannedBatches)} />
      <Line
        label={t('planning.firmBatches')}
        value={formatInteger(cell.firmBatches)}
        highlight={firmDiffers}
        {...(cell.firmChangeReason === null || cell.firmChangeReason === ''
          ? {}
          : { title: cell.firmChangeReason })}
      />
    </div>
  );
}
