import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { Alert } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { EmptyState, useGridLoading } from '../../../../shared/list';
import { useReadings, type ParameterReadingView } from '../../api';
import { staticGrid } from '../../staticGrid';
import { ReadingCreateForm } from './ReadingCreateForm';
import { useReadingGridColumns } from './readingGridColumns';

export function ReadingsTab({ batchId }: { readonly batchId: number }) {
  const { t } = useTranslation();
  const readings = useReadings(batchId);
  const columns = useReadingGridColumns(t);
  const rows = readings.data ?? [];
  const gridLoading = useGridLoading(readings);
  return (
    <section className="grid gap-4">
      {readings.isError && <Alert variant="destructive">{problemMessage(readings.error)}</Alert>}
      {!readings.isFetching && rows.length === 0 ? (
        <EmptyState compact icon="factory" text={t('production.readings.empty')} />
      ) : (
        <DataGrid<ParameterReadingView>
          columns={columns}
          rows={rows}
          total={rows.length}
          query={staticGrid(rows.length)}
          onQueryChange={() => undefined}
          rowId={(r) => String(r.id)}
          loading={gridLoading}
        />
      )}
      <ReadingCreateForm batchId={batchId} />
    </section>
  );
}
