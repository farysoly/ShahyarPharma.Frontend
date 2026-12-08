import { useTranslation } from 'react-i18next';

import type { ForecastMatrixCellView } from '../../api';
import { wholeQtyDisplay } from '../../qtyDisplay';

function intervalTitle(label: string, cell: ForecastMatrixCellView): string | undefined {
  if (cell.lowerQty === null || cell.lowerQty === '' || cell.upperQty === null || cell.upperQty === '') {
    return undefined;
  }
  return `${label} ${wholeQtyDisplay(cell.lowerQty)} – ${wholeQtyDisplay(cell.upperQty)}`;
}

export function ForecastCell({
  cell,
  isHistory,
  canAdjust,
  onAdjust,
}: {
  readonly cell: ForecastMatrixCellView | null;
  readonly isHistory: boolean;
  readonly canAdjust: boolean;
  readonly onAdjust: (cell: ForecastMatrixCellView) => void;
}) {
  const { t } = useTranslation();
  if (isHistory) {
    return (
      <span className="num block px-1 py-2 text-center text-sm">{wholeQtyDisplay(cell?.actualQty)}</span>
    );
  }
  const qty = cell?.effectiveQty;
  const empty = qty === null || qty === undefined || qty === '';
  const adjusted = cell?.adjustedQty !== null && cell?.adjustedQty !== '' && cell?.adjustedQty !== undefined;
  const inner = (
    <span className={`num block text-center text-sm font-semibold ${empty ? 'text-muted-foreground' : ''}`}>
      {wholeQtyDisplay(qty)}
      {adjusted ? <span className="ms-0.5 text-[10px] font-normal text-muted-foreground">*</span> : null}
    </span>
  );
  const title =
    cell === null || empty
      ? t('planning.clickToEnter')
      : intervalTitle(t('planning.workbench.interval'), cell);
  if (!canAdjust || cell === null) {
    return (
      <div className="px-1 py-2" title={title}>
        {inner}
      </div>
    );
  }
  return (
    <button
      type="button"
      className="w-full px-1 py-2 hover:bg-primary/10"
      title={title}
      onClick={() => {
        onAdjust(cell);
      }}
    >
      {inner}
    </button>
  );
}
