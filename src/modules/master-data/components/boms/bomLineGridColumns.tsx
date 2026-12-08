import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { useMemo } from 'react';

import type { BomLineView } from '../../api';
import { isMasked } from '../../masked';
import { MaskedQuantity } from '../MaskedQuantity';
import { PlaceholderBadge } from '../PlaceholderBadge';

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
        valueFormatter: (p: { data?: BomLineView | undefined }) =>
          p.data === undefined ? '' : formatInteger(p.data.lineNo),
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
        cellRenderer: (p: { data?: BomLineView | undefined }) => {
          if (p.data === undefined) return null;
          if (isMasked(p.data)) return t('masterData.masked');
          return p.data.overagePct === null ? '—' : formatDecimal(p.data.overagePct);
        },
      },
      {
        colId: 'wastePct',
        headerName: t('masterData.bomLine.wastePct'),
        cellRenderer: (p: { data?: BomLineView | undefined }) => {
          if (p.data === undefined) return null;
          if (isMasked(p.data)) return t('masterData.masked');
          return p.data.wastePct === null ? '—' : formatDecimal(p.data.wastePct);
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
        cellRenderer: (p: { data?: BomLineView | undefined }) => {
          if (p.data === undefined) return null;
          if (isMasked(p.data)) return t('masterData.masked');
          return p.data.referenceAssayPct === null ? '—' : formatDecimal(p.data.referenceAssayPct);
        },
      },
      {
        colId: 'placeholder',
        headerName: t('masterData.placeholder'),
        cellRenderer: (p: { data?: BomLineView | undefined }) =>
          p.data === undefined ? null : <PlaceholderBadge isPlaceholder={p.data.isPlaceholder} />,
      },
    ],
    [t, basisLabel, categoryLabel, roleLabel, packLabel],
  );
}
