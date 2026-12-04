import { useTranslation } from 'react-i18next';

import type { ForecastMatrixCellView } from '../../api';
import { qtyDisplay } from '../../qtyDisplay';

export function ForecastCell({
  cell,
  canAdjust,
  onAdjust,
}: {
  readonly cell: ForecastMatrixCellView;
  readonly canAdjust: boolean;
  readonly onAdjust: (cell: ForecastMatrixCellView) => void;
}) {
  const { t } = useTranslation();
  if (cell.isHistory) {
    return (
      <div className="grid gap-0.5 px-2 py-1">
        <span dir="ltr" className="font-mono">
          {qtyDisplay(cell.calculatedQty)}
        </span>
        <span dir="ltr" className="font-mono text-xs text-muted-foreground">
          {t('planning.actual')}: {qtyDisplay(cell.actualQty)}
        </span>
      </div>
    );
  }
  const adjusted = cell.adjustedQty !== null && cell.adjustedQty !== '';
  const inner = (
    <div className="grid gap-0.5">
      <span dir="ltr" className="font-mono">
        {qtyDisplay(cell.effectiveQty)}
      </span>
      {adjusted && (
        <span className="text-xs text-muted-foreground">
          <span dir="ltr" className="font-mono">
            {qtyDisplay(cell.calculatedQty)}
          </span>{' '}
          {t('planning.adjusted')}
        </span>
      )}
    </div>
  );
  if (!canAdjust) {
    return <div className="px-2 py-1">{inner}</div>;
  }
  return (
    <button
      type="button"
      className="w-full px-2 py-1 text-start hover:bg-muted/60"
      onClick={() => {
        onAdjust(cell);
      }}
    >
      {inner}
    </button>
  );
}
