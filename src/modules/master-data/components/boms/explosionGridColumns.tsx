import type { ColDef } from '@shahyar/data-grid';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import type { BomExplosionNodeView } from '../../api';
import { isMasked } from '../../masked';
import { MaskedQuantity } from '../MaskedQuantity';

export function useExplosionGridColumns(t: (k: string) => string): ColDef<BomExplosionNodeView>[] {
  return useMemo(
    () => [
      {
        field: 'level',
        headerName: t('masterData.explosion.level'),
        valueFormatter: (p: { data?: BomExplosionNodeView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.level),
      },
      {
        colId: 'item',
        headerName: t('masterData.component'),
        valueGetter: (p: { data?: BomExplosionNodeView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.itemCode === null || row.itemCode === ''
            ? row.itemName
            : `${row.itemCode} — ${row.itemName}`;
        },
      },
      {
        colId: 'requiredQuantity',
        headerName: t('masterData.explosion.requiredQuantity'),
        cellRenderer: (p: { data?: BomExplosionNodeView | undefined }) =>
          p.data === undefined ? null : (
            <MaskedQuantity
              quantity={p.data.requiredQuantity}
              unitCode={p.data.baseUnitCode}
              masked={isMasked(p.data)}
            />
          ),
      },
      {
        field: 'qtyBasisCode',
        headerName: t('masterData.bomLine.basis'),
        cellClass: 'font-mono',
      },
    ],
    [t],
  );
}
