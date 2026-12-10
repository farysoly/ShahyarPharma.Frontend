import { DataGrid } from '@shahyar/data-grid';
import { formatDecimal, formatInteger } from '@shahyar/lib';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { EmptyState } from '../../../../shared/list';
import { useUnitName } from '../../../../shared/pickers';
import type { ContainerView } from '../../api';
import { staticGrid } from '../../staticGrid';

export function LotContainersSection({ containers }: { readonly containers: readonly ContainerView[] }) {
  const { t } = useTranslation();
  const { nameById } = useUnitName();
  const { label } = useCodeLabel();
  const dash = '—';
  const columns = useMemo(
    () => [
      {
        field: 'no' as const,
        headerName: t('inventory.lot.containerNo'),
        cellRenderer: (p: { data?: ContainerView | undefined }) =>
          p.data === undefined ? null : (
            <span dir="ltr" className="font-mono">
              {formatInteger(p.data.no)}
            </span>
          ),
      },
      {
        field: 'qty' as const,
        headerName: t('inventory.lot.txQty'),
        valueFormatter: (p: { data?: ContainerView | undefined }) =>
          p.data === undefined ? '' : formatDecimal(p.data.qty),
      },
      {
        field: 'unitId' as const,
        headerName: t('inventory.lots.unit'),
        cellRenderer: (p: { data?: ContainerView | undefined }) =>
          p.data === undefined ? null : nameById(p.data.unitId),
      },
      {
        colId: 'locationCode',
        headerName: t('inventory.lot.location'),
        valueGetter: (p: { data?: ContainerView | undefined }) => {
          const code = p.data?.locationCode?.trim() ?? '';
          if (code === '') return dash;
          return label('zone', code);
        },
      },
    ],
    [label, nameById, t],
  );
  return (
    <section className="grid gap-2">
      <h3 className="font-semibold">{t('inventory.lot.containers')}</h3>
      {containers.length === 0 ? (
        <EmptyState compact icon="cube" text={t('inventory.lot.containers.empty')} />
      ) : (
        <DataGrid<ContainerView>
          columns={columns}
          rows={[...containers]}
          total={containers.length}
          query={staticGrid(containers.length)}
          onQueryChange={() => undefined}
          rowId={(r) => String(r.id)}
          loading={false}
        />
      )}
    </section>
  );
}
