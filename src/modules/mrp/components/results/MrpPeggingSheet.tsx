import { formatDecimal, formatInteger } from '@shahyar/lib';
import { Alert, Dialog, SheetContent } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { MrpPeggingView, MrpResultView } from '../../api';

export function MrpPeggingSheet({
  result,
  onClose,
}: {
  readonly result: MrpResultView | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const rows = result === null ? [] : peggingRows(result.pegging);
  const invalid = result !== null && !Array.isArray(result.pegging);
  return (
    <Dialog
      open={result !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent title={t('mrp.pegging.title')} closeLabel={t('app.close')}>
        {invalid && <Alert variant="destructive">{t('mrp.pegging.invalid')}</Alert>}
        <table className="w-full text-sm">
          <thead>
            <tr className="text-start">
              <th>{t('mrp.pegging.batch')}</th>
              <th>{t('mrp.pegging.product')}</th>
              <th>{t('mrp.pegging.month')}</th>
              <th>{t('mrp.pegging.contribution')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${String(row.plannedBatchId)}-${String(row.productId)}-${String(index)}`}>
                <td>
                  <span dir="ltr" className="font-mono">
                    {row.batchNumber === null || row.batchNumber === ''
                      ? formatInteger(row.plannedBatchId)
                      : row.batchNumber}
                  </span>
                </td>
                <td>
                  <span dir="ltr" className="font-mono">
                    {formatInteger(row.productId)}
                  </span>
                </td>
                <td>
                  <span dir="ltr" className="font-mono">
                    {formatInteger(row.year)}/{formatInteger(row.month)}
                  </span>
                </td>
                <td>
                  <span dir="ltr" className="font-mono">
                    {formatDecimal(row.grossContribution)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SheetContent>
    </Dialog>
  );
}

function peggingRows(value: MrpResultView['pegging']): MrpPeggingView[] {
  return Array.isArray(value) ? value : [];
}
