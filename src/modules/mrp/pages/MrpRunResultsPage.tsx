import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { IntegerField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ItemPicker } from '../../../shared/pickers';
import { PURCHASING_PERMISSIONS, useCreateRequisitionFromMrp } from '../../purchasing';
import { useMrpRun, useMrpRunResults, type MrpResultView } from '../api';
import { ConvertToRequisitionDialog } from '../components/results/ConvertToRequisitionDialog';
import { MrpPeggingSheet } from '../components/results/MrpPeggingSheet';
import { useMrpResultGridColumns } from '../components/results/mrpResultGridColumns';
import { MrpRunStatusActions } from '../components/runs/MrpRunStatusActions';
import { optionalInteger } from '../optionalInteger';

function integerFromUnknown(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = (source as Record<string, unknown>)[key];
  return typeof raw === 'string' ? parseIntegerText(raw) : null;
}

export function MrpRunResultsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const runId = integerFromUnknown(useParams({ strict: false }), 'runId');
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'itemId' });
  const [itemId, setItemId] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [pegging, setPegging] = useState<MrpResultView | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const itemIdNum = optionalInteger(itemId);
  const yearNum = optionalInteger(year);
  const monthNum = optionalInteger(month);
  const detail = useMrpRun(runId);
  const results = useMrpRunResults(runId, {
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(itemIdNum === null ? {} : { itemId: itemIdNum }),
    ...(yearNum === null ? {} : { year: yearNum }),
    ...(monthNum === null ? {} : { month: monthNum }),
  });
  const create = useCreateRequisitionFromMrp();
  const toggle = (id: number) => {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  };
  const columns = useMrpResultGridColumns(t, selectedIds, toggle, setPegging);
  const run = detail.data;
  if (runId === null) return <p>{t('app.notFound')}</p>;
  const convertSelected = () => {
    create.mutate(
      { runId, body: { resultIds: selectedIds } },
      {
        onSuccess: (id) => {
          void navigate({ to: '/purchasing/requisitions', search: { id: String(id) } } as never);
        },
      },
    );
  };
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => {
            void navigate({ to: '/mrp/runs' } as never);
          }}
        >
          {t('mrp.runs.title')}
        </Button>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {run !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">
                {t('mrp.results.title')}{' '}
                <span dir="ltr" className="font-mono">
                  {run.number}
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <span dir="ltr" className="font-mono">
                  {t('mrp.runs.mpsVersion')} {formatInteger(run.mpsVersionId)}
                </span>
                <span dir="ltr" className="font-mono">
                  {run.statusCode}
                </span>
                <ProvenanceToggle />
              </div>
            </div>
            {!run.inventoryAvailable && <Alert variant="warning">{t('mrp.runs.inventoryUnavailable')}</Alert>}
            <MrpRunStatusActions
              run={run}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
          </>
        )}
        {results.isError && <Alert variant="destructive">{problemMessage(results.error)}</Alert>}
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <DataGrid<MrpResultView>
          columns={columns}
          rows={results.data?.items}
          total={results.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={results.isFetching}
          toolbar={
            <>
              <div className="w-36">
                <ItemPicker
                  id="mrp-filter-item"
                  label={t('mrp.results.item')}
                  value={itemId}
                  onChange={(v) => {
                    setItemId(v);
                    resetPage();
                  }}
                />
              </div>
              <div className="w-28">
                <IntegerField
                  id="mrp-filter-year"
                  label={t('mrp.results.year')}
                  value={year}
                  onChange={(v) => {
                    setYear(v);
                    resetPage();
                  }}
                />
              </div>
              <div className="w-28">
                <IntegerField
                  id="mrp-filter-month"
                  label={t('mrp.results.month')}
                  value={month}
                  onChange={(v) => {
                    setMonth(v);
                    resetPage();
                  }}
                />
              </div>
              <Can permission={PURCHASING_PERMISSIONS.requisitionManage}>
                <Button
                  disabled={create.isPending}
                  onClick={() => {
                    if (selectedIds.length === 0) {
                      setConfirmAll(true);
                      return;
                    }
                    convertSelected();
                  }}
                >
                  {t('mrp.toPr.button')}
                </Button>
              </Can>
            </>
          }
        />
      </div>
      <MrpPeggingSheet
        result={pegging}
        onClose={() => {
          setPegging(null);
        }}
      />
      <ConvertToRequisitionDialog open={confirmAll} onOpenChange={setConfirmAll} runId={runId} />
    </ProvenanceProvider>
  );
}
