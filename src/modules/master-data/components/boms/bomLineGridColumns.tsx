import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { useMemo } from 'react';

import { emptyCell, numericCellClass } from '../../../../shared/list';
import type { BomLineView } from '../../api';
import { isMasked } from '../../masked';
import { MaskedQuantity } from '../MaskedQuantity';

function lookupText(code: string | null | undefined, labelOf: (code: string) => string): string {
  if (code === null || code === undefined || code === '') return '—';
  return labelOf(code);
}

export function useBomLineGridColumns(t: (k: string) => string): ColDef<BomLineView>[] {
  const basisLabel = useLookupLabels('qtyBasis');
  const categoryLabel = useLookupLabels('bomCategories');
  const roleLabel = useLookupLabels('lineRoles');
  const packLabel = useLookupLabels('packLevels');
  return useMemo(
    () => [
      {
        field: 'lineNo',
        headerName: t('masterData.bomLine.lineNo'),
        cellClass: numericCellClass,
        valueFormatter: (p: { data?: BomLineView | undefined }) =>
          p.data === undefined ? emptyCell(null) : formatInteger(p.data.lineNo),
      },
      {
        colId: 'component',
        headerName: t('masterData.bomLine.component'),
        valueGetter: (p: { data?: BomLineView | undefined }) => {
          const row = p.data;
          if (row === undefined) return '';
          return row.componentItemCode === null || row.componentItemCode === ''
            ? row.componentItemName
            : `${row.componentItemCode} — ${row.componentItemName}`;
        },
      },
      {
        colId: 'quantity',
        headerName: t('masterData.bomLine.quantity'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: BomLineView | undefined }) =>
          p.data === undefined ? null : (
            <MaskedQuantity quantity={p.data.quantity} unitCode={p.data.unitCode} masked={isMasked(p.data)} />
          ),
      },
      {
        field: 'qtyBasisCode',
        headerName: t('masterData.bomLine.basis'),
        valueFormatter: (p: { data?: BomLineView | undefined }) =>
          lookupText(p.data?.qtyBasisCode, basisLabel),
      },
      {
        field: 'categoryCode',
        headerName: t('masterData.bomLine.category'),
        valueFormatter: (p: { data?: BomLineView | undefined }) =>
          lookupText(p.data?.categoryCode, categoryLabel),
      },
      {
        field: 'lineRoleCode',
        headerName: t('masterData.bomLine.role'),
        valueFormatter: (p: { data?: BomLineView | undefined }) =>
          lookupText(p.data?.lineRoleCode, roleLabel),
      },
      {
        field: 'packLevelCode',
        headerName: t('masterData.bomLine.packLevel'),
        valueFormatter: (p: { data?: BomLineView | undefined }) =>
          lookupText(p.data?.packLevelCode, packLabel),
      },
      {
        colId: 'overagePct',
        headerName: t('masterData.bomLine.overagePct'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: BomLineView | undefined }) => {
          if (p.data === undefined) return null;
          if (isMasked(p.data)) return t('masterData.masked');
          return emptyCell(p.data.overagePct === null ? null : formatDecimal(p.data.overagePct));
        },
      },
      {
        colId: 'wastePct',
        headerName: t('masterData.bomLine.wastePct'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: BomLineView | undefined }) => {
          if (p.data === undefined) return null;
          if (isMasked(p.data)) return t('masterData.masked');
          return emptyCell(p.data.wastePct === null ? null : formatDecimal(p.data.wastePct));
        },
      },
      {
        field: 'isAssayAdjusted',
        headerName: t('masterData.bomLine.assayAdjusted'),
        valueGetter: (p: { data?: BomLineView | undefined }) =>
          p.data?.isAssayAdjusted === true ? t('app.yes') : t('app.no'),
      },
      {
        field: 'referenceAssayPct',
        headerName: t('masterData.bomLine.referenceAssayPct'),
        cellClass: numericCellClass,
        cellRenderer: (p: { data?: BomLineView | undefined }) => {
          if (p.data === undefined) return null;
          if (isMasked(p.data)) return t('masterData.masked');
          return emptyCell(
            p.data.referenceAssayPct === null ? null : formatDecimal(p.data.referenceAssayPct),
          );
        },
      },
    ],
    [t, basisLabel, categoryLabel, roleLabel, packLabel],
  );
}
