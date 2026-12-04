import type { ColDef } from '@shahyar/data-grid';
import { formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';

import type { OosView } from '../../api';

export function useOosGridColumns(t: (k: string) => string): ColDef<OosView>[] {
  return useMemo(() => {
    const resultLabel = (code: string | null) => {
      if (code === 'INVALID') return t('qc.oos.resultInvalid');
      if (code === 'CONFIRMED') return t('qc.oos.resultConfirmed');
      return code ?? '';
    };
    return [
      {
        field: 'number',
        headerName: t('qc.oos.number'),
        cellRenderer: (p: { data?: OosView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.number}
            </span>
          ),
      },
      {
        colId: 'lot',
        headerName: t('qc.oos.lot'),
        cellRenderer: (p: { data?: OosView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.lotNumber ?? formatInteger(p.data.lotId)}
            </span>
          ),
      },
      {
        field: 'testResultId',
        headerName: t('qc.oos.testResult'),
        cellRenderer: (p: { data?: OosView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.testResultId)}
            </span>
          ),
      },
      { field: 'description', headerName: t('qc.oos.description') },
      {
        field: 'statusCode',
        headerName: t('qc.oos.status'),
        cellRenderer: (p: { data?: OosView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {p.data.statusCode}
            </span>
          ),
      },
      {
        field: 'result',
        headerName: t('qc.oos.result'),
        valueFormatter: (p: { data?: OosView | undefined }) =>
          p.data === undefined ? '' : resultLabel(p.data.result),
      },
    ];
  }, [t]);
}
