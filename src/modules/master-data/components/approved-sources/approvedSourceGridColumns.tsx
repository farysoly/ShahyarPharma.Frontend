import type { ColDef } from '@shahyar/data-grid';
import { formatJalaliDate } from '@shahyar/lib';
import { useMemo } from 'react';

import { emptyCell, gridEditColumn } from '../../../../shared/list';
import { StatusChip } from '../../../../shared/ui';
import type { ApprovedSourceView } from '../../api';

export function useApprovedSourceGridColumns(
  t: (k: string) => string,
  onEdit: (row: ApprovedSourceView) => void,
): ColDef<ApprovedSourceView>[] {
  return useMemo(
    () => [
      {
        colId: 'supplier',
        headerName: t('masterData.asl.supplier'),
        flex: 1.4,
        minWidth: 150,
        valueGetter: (p: { data?: ApprovedSourceView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.supplierCode === null || row.supplierCode === ''
            ? emptyCell(row.supplierName)
            : `${row.supplierCode} — ${row.supplierName}`;
        },
      },
      {
        colId: 'item',
        headerName: t('masterData.asl.item'),
        flex: 1.4,
        minWidth: 150,
        valueGetter: (p: { data?: ApprovedSourceView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.itemCode === null || row.itemCode === ''
            ? emptyCell(row.itemName)
            : `${row.itemCode} — ${row.itemName}`;
        },
      },
      {
        field: 'manufacturerName',
        headerName: t('masterData.asl.manufacturer'),
        flex: 1,
        minWidth: 120,
        valueFormatter: (p: { data?: ApprovedSourceView | undefined }) => emptyCell(p.data?.manufacturerName),
      },
      {
        field: 'statusCode',
        headerName: t('masterData.status'),
        flex: 0.8,
        minWidth: 110,
        cellRenderer: (p: { data?: ApprovedSourceView | undefined }) =>
          p.data === undefined ? null : <StatusChip code={p.data.statusCode} />,
      },
      {
        field: 'validUntil',
        headerName: t('masterData.asl.validUntil'),
        flex: 0.8,
        minWidth: 110,
        valueGetter: (p: { data?: ApprovedSourceView | undefined }) =>
          p.data?.validUntil === null || p.data?.validUntil === undefined
            ? emptyCell(null)
            : formatJalaliDate(p.data.validUntil),
      },
      gridEditColumn(t, onEdit),
    ],
    [onEdit, t],
  );
}
