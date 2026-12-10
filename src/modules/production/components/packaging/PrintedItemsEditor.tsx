import { DecimalField } from '@shahyar/form-fields';
import { formatDecimal } from '@shahyar/lib';
import { Alert, Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { entityLabel } from '../../../../shared/labels';
import type { PackagingPrintedItemInput, PackagingPrintedItemView } from '../../api';

export function PrintedItemsEditor({
  items,
  hasPrintedMismatch,
  onChange,
}: {
  readonly items: readonly PackagingPrintedItemView[];
  readonly hasPrintedMismatch: boolean;
  readonly onChange: (rows: PackagingPrintedItemInput[]) => void;
}) {
  const { t } = useTranslation();
  const update = (index: number, patch: Partial<PackagingPrintedItemInput>) => {
    onChange(
      items.map((row, i) => ({
        itemId: row.itemId,
        consumedQty: i === index && patch.consumedQty !== undefined ? patch.consumedQty : row.consumedQty,
        wasteQty: i === index && patch.wasteQty !== undefined ? patch.wasteQty : row.wasteQty,
        returnedQty: i === index && patch.returnedQty !== undefined ? patch.returnedQty : row.returnedQty,
        unitId: row.unitId,
        issuedQty: row.issuedQty,
      })),
    );
  };
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      <h3 className="font-semibold">{t('production.packaging.printed')}</h3>
      {hasPrintedMismatch && <Alert variant="warning">{t('production.packaging.mismatch')}</Alert>}
      {items.map((row, index) => (
        <div key={row.itemId} className="grid gap-2 rounded-md border p-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{entityLabel(row.itemName, row.itemCode)}</span>
            <span>
              {t('production.packaging.issued')}: {formatDecimal(row.issuedQty)}
            </span>
            {row.issuedQty === null && (
              <Badge variant="warning">{t('production.packaging.issuedUnknown')}</Badge>
            )}
            <span>
              {t('production.packaging.difference')}: {formatDecimal(row.difference)}
            </span>
          </div>
          <DecimalField
            id={`prd-pi-c-${toIdValue(row.itemId)}`}
            label={t('production.packaging.consumed')}
            kind="quantity"
            value={row.consumedQty}
            onChange={(v) => {
              update(index, { consumedQty: v });
            }}
          />
          <DecimalField
            id={`prd-pi-w-${toIdValue(row.itemId)}`}
            label={t('production.packaging.waste')}
            kind="quantity"
            value={row.wasteQty}
            onChange={(v) => {
              update(index, { wasteQty: v });
            }}
          />
          <DecimalField
            id={`prd-pi-r-${toIdValue(row.itemId)}`}
            label={t('production.packaging.returned')}
            kind="quantity"
            value={row.returnedQty}
            onChange={(v) => {
              update(index, { returnedQty: v });
            }}
          />
        </div>
      ))}
    </div>
  );
}
