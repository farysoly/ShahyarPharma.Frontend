import type { ColDef } from '@shahyar/data-grid';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Badge, Button, Input } from '@shahyar/ui';
import { useMemo } from 'react';

import type { MrpResultView } from '../../api';
import { mrpWarningText } from './warningText';

export function useMrpResultGridColumns(
  t: (k: string) => string,
  selectedIds: readonly number[],
  onToggle: (id: number) => void,
  onPegging: (row: MrpResultView) => void,
): ColDef<MrpResultView>[] {
  return useMemo(
    () => [
      {
        colId: 'select',
        headerName: t('mrp.results.select'),
        width: 72,
        cellRenderer: (p: { data?: MrpResultView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          return (
            <Input
              type="checkbox"
              className="size-4"
              checked={selectedIds.includes(row.id)}
              onChange={() => {
                onToggle(row.id);
              }}
            />
          );
        },
      },
      {
        field: 'itemId',
        headerName: t('mrp.results.item'),
        cellRenderer: (p: { data?: MrpResultView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.itemId)}
            </span>
          ),
      },
      {
        colId: 'month',
        headerName: t('mrp.results.month'),
        cellRenderer: (p: { data?: MrpResultView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.year)}/{formatInteger(p.data.month)}
            </span>
          ),
      },
      decimalCol('grossRequirement', t('mrp.results.gross')),
      decimalCol('safetyStock', t('mrp.results.safetyStock')),
      decimalCol('availableReleased', t('mrp.results.availableReleased')),
      decimalCol('openPo', t('mrp.results.openPo')),
      decimalCol('netRequirement', t('mrp.results.net')),
      decimalCol('suggestedQty', t('mrp.results.suggested')),
      {
        field: 'unitId',
        headerName: t('mrp.results.unit'),
        cellRenderer: (p: { data?: MrpResultView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.unitId)}
            </span>
          ),
      },
      {
        field: 'needByDate',
        headerName: t('mrp.results.needByDate'),
        valueGetter: (p: { data?: MrpResultView | undefined }) => formatJalaliDate(p.data?.needByDate),
      },
      {
        colId: 'warnings',
        headerName: t('mrp.results.warnings'),
        cellRenderer: (p: { data?: MrpResultView | undefined }) =>
          p.data === undefined ? null : (
            <div className="flex flex-wrap gap-1">
              {p.data.warnings.map((code) => (
                <Badge key={code} variant="warning">
                  {mrpWarningText(code, t)}
                </Badge>
              ))}
            </div>
          ),
      },
      {
        colId: 'pegging',
        headerName: t('mrp.results.pegging'),
        cellRenderer: (p: { data?: MrpResultView | undefined }) => {
          const row = p.data;
          if (row === undefined) return null;
          return (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onPegging(row);
              }}
            >
              {t('mrp.results.pegging')}
            </Button>
          );
        },
      },
    ],
    [onPegging, onToggle, selectedIds, t],
  );
}

function decimalCol(field: keyof MrpResultView, headerName: string): ColDef<MrpResultView> {
  return {
    field,
    headerName,
    cellRenderer: (p: { data?: MrpResultView | undefined }) => {
      if (p.data === undefined) return null;
      const raw = p.data[field];
      return (
        <span dir="ltr" className="font-mono">
          {typeof raw === 'string' ? formatDecimal(raw) : ''}
        </span>
      );
    },
  };
}
