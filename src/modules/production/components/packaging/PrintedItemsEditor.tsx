import { DecimalField } from '@shahyar/form-fields';
import { formatDecimal, parseIntegerText } from '@shahyar/lib';
import { Alert, Badge } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { entityLabel } from '../../../../shared/labels';
import { ItemPicker } from '../../../../shared/pickers';
import type { PackagingPrintedItemInput, PackagingPrintedItemView } from '../../api';

export function PrintedItemsEditor({
  items,
  hasPrintedMismatch,
  onChange,
}: {
  readonly items: readonly PackagingPrintedItemView[];
  readonly hasPrintedMismatch: boolean;
  readonly onChange: (rows: PackagingPrintedItemView[]) => void;
}) {
  const { t } = useTranslation();
  const [newItemId, setNewItemId] = useState('');
  const update = (index: number, patch: Partial<PackagingPrintedItemInput>) => {
    onChange(
      items.map((row, i) =>
        i !== index
          ? row
          : {
              ...row,
              consumedQty: patch.consumedQty ?? row.consumedQty,
              wasteQty: patch.wasteQty ?? row.wasteQty,
              returnedQty: patch.returnedQty ?? row.returnedQty,
              issuedQty: patch.issuedQty === undefined ? row.issuedQty : patch.issuedQty,
            },
      ),
    );
  };
  return (
    <div className="grid gap-3">
      <h3 className="font-semibold">{t('production.packaging.printed')}</h3>
      {hasPrintedMismatch && <Alert variant="warning">{t('production.packaging.mismatch')}</Alert>}
      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">{t('production.packaging.printedEmpty')}</p>
      )}
      {items.map((row, index) => (
        <div key={row.itemId} className="grid gap-2 rounded-md border p-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{entityLabel(row.itemName, row.itemCode) || toIdValue(row.itemId)}</span>
            {row.issuedQty === null && (
              <Badge variant="warning">{t('production.packaging.issuedUnknown')}</Badge>
            )}
            {row.difference !== null && row.difference !== '' && (
              <span>
                {t('production.packaging.difference')}: {formatDecimal(row.difference)}
              </span>
            )}
          </div>
          <DecimalField
            id={`prd-pi-i-${toIdValue(row.itemId)}`}
            label={t('production.packaging.issued')}
            kind="quantity"
            value={row.issuedQty ?? ''}
            onChange={(v) => {
              update(index, { issuedQty: v === '' ? null : v });
            }}
          />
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
      <ItemPicker
        id="prd-pi-add"
        label={t('production.packaging.addPrinted')}
        value={newItemId}
        excludeItemIds={items.map((row) => row.itemId)}
        onChange={setNewItemId}
        onItemChosen={(item) => {
          const itemId = parseIntegerText(item.itemId);
          const unitId = parseIntegerText(item.baseUnitId);
          if (itemId === null || unitId === null || unitId <= 0) {
            return;
          }
          if (items.some((row) => row.itemId === itemId)) {
            setNewItemId('');
            return;
          }
          onChange([
            ...items,
            {
              itemId,
              issuedQty: null,
              consumedQty: '0',
              wasteQty: '0',
              returnedQty: '0',
              unitId,
              difference: null,
            },
          ]);
          setNewItemId('');
        }}
      />
    </div>
  );
}
