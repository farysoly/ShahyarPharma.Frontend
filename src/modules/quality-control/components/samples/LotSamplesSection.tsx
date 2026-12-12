import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState, useGridLoading } from '../../../../shared/list';
import { useSamples, type SampleView } from '../../api';
import { QUALITY_CONTROL_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { SampleFormDialog } from './SampleFormDialog';
import { useSampleGridColumns } from './sampleGridColumns';

export function LotSamplesSection({
  lotId,
  unitId,
  onSelectSample,
}: {
  readonly lotId: number;
  readonly unitId: number;
  readonly onSelectSample: (sample: SampleView) => void;
}) {
  const { t } = useTranslation();
  const canAdd = useCan(QUALITY_CONTROL_PERMISSIONS.sampleManage);
  const [creating, setCreating] = useState(false);
  const samples = useSamples({ lotId, page: 1, pageSize: 100 });
  const columns = useSampleGridColumns(t);
  const gridLoading = useGridLoading(samples);
  const list = samples.isPlaceholderData ? undefined : samples.data?.items;
  const items = list ?? [];
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{t('qc.samples.title')}</h2>
        <Can permission={QUALITY_CONTROL_PERMISSIONS.sampleManage}>
          <Button
            size="sm"
            onClick={() => {
              setCreating(true);
            }}
          >
            {t('qc.samples.create')}
          </Button>
        </Can>
      </div>
      {samples.isError && <Alert variant="destructive">{problemMessage(samples.error)}</Alert>}
      {!samples.isFetching && items.length === 0 ? (
        <EmptyState
          compact
          icon="flask"
          text={t('qc.samples.empty')}
          {...(canAdd
            ? {
                cta: t('qc.samples.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {})}
        />
      ) : (
        <DataGrid<SampleView>
          columns={columns}
          rows={items}
          total={samples.data?.total ?? items.length}
          query={staticGrid(samples.data?.total ?? items.length)}
          onQueryChange={() => undefined}
          rowId={(r) => String(r.id)}
          loading={gridLoading}
          onRowClicked={onSelectSample}
        />
      )}
      <SampleFormDialog open={creating} onOpenChange={setCreating} lotId={lotId} unitId={unitId} />
    </section>
  );
}
