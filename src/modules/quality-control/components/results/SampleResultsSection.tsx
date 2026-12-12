import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState, useGridLoading } from '../../../../shared/list';
import { useTestResults, type SampleView, type TestResultView } from '../../api';
import { QUALITY_CONTROL_PERMISSIONS } from '../../permissions';
import { staticGrid, staticGridShellClass, staticGridShellStyle } from '../../staticGrid';
import { OosFormDialog } from '../oos/OosFormDialog';
import { TestResultFormDialog } from './TestResultFormDialog';
import { useResultGridColumns } from './resultGridColumns';

export function SampleResultsSection({
  sample,
  sampleCount,
}: {
  readonly sample: SampleView | null;
  readonly sampleCount?: number;
}) {
  const { t } = useTranslation();
  const canAdd = useCan(QUALITY_CONTROL_PERMISSIONS.resultEnter);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<TestResultView | null>(null);
  const [oosFor, setOosFor] = useState<TestResultView | null>(null);
  const results = useTestResults(
    {
      sampleId: sample?.id ?? 0,
      page: 1,
      pageSize: 100,
    },
    sample !== null,
  );
  const gridLoading = useGridLoading(results);
  const columns = useResultGridColumns(t);
  const items = results.isPlaceholderData ? [] : (results.data?.items ?? []);
  const total = results.isPlaceholderData ? 0 : (results.data?.total ?? items.length);
  const showEmpty = !results.isFetching && !results.isPlaceholderData && items.length === 0;
  if (sample === null) {
    return (
      <section className="grid gap-2">
        <h2 className="font-semibold">{t('qc.results.title')}</h2>
        <p className="text-sm text-muted-foreground">
          {sampleCount === 0 ? t('qc.workbench.needSample') : t('qc.workbench.selectSample')}
        </p>
      </section>
    );
  }
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{t('qc.results.title')}</h2>
        <Can permission={QUALITY_CONTROL_PERMISSIONS.resultEnter}>
          <Button
            size="sm"
            onClick={() => {
              setCreating(true);
            }}
          >
            {t('qc.results.create')}
          </Button>
        </Can>
      </div>
      {results.isError && <Alert variant="destructive">{problemMessage(results.error)}</Alert>}
      {showEmpty ? (
        <EmptyState
          compact
          icon="flask"
          text={t('qc.results.empty')}
          {...(canAdd
            ? {
                cta: t('qc.results.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {})}
        />
      ) : (
        <div className={staticGridShellClass} style={staticGridShellStyle(items.length)}>
          <DataGrid<TestResultView>
            columns={columns}
            rows={items}
            total={total}
            query={staticGrid(total)}
            onQueryChange={() => undefined}
            rowId={(r) => String(r.id)}
            loading={gridLoading}
            onRowClicked={(row) => {
              if (!row.hasOos) setEditing(row);
            }}
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {items
          .filter((row) => row.isPass === false && !row.hasOos)
          .map((row) => (
            <Can key={row.id} permission={QUALITY_CONTROL_PERMISSIONS.oosManage}>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setOosFor(row);
                }}
              >
                {t('qc.results.createOos')}
              </Button>
            </Can>
          ))}
      </div>
      {(creating || editing !== null) && (
        <TestResultFormDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setCreating(false);
              setEditing(null);
            }
          }}
          sampleId={sample.id}
          editing={editing}
        />
      )}
      {oosFor !== null && (
        <OosFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setOosFor(null);
          }}
          testResultId={oosFor.id}
        />
      )}
    </section>
  );
}
