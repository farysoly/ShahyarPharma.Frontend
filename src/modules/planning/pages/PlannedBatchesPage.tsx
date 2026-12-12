import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { parseIntegerText } from '@shahyar/lib';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useGridLoading, useListQueryState } from '../../../shared/list';
import { MpsPicker } from '../../../shared/pickers';
import { usePlannedBatches, type PlannedBatchListItemView } from '../api';
import { MonthYearFields } from '../components/MonthYearFields';
import { usePlannedBatchGridColumns } from '../components/batches/plannedBatchGridColumns';
import { PLANNED_BATCH_ENTITY } from '../permissions';

export function PlannedBatchesPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'plannedMonth' });
  const [statusCode, setStatusCode] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [mpsIdText, setMpsIdText] = useState('');
  const mpsVersionId = parseIntegerText(mpsIdText);
  const plannedYear = parseIntegerText(year.trim());
  const plannedMonth = parseIntegerText(month.trim());
  const batches = usePlannedBatches({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
    ...(mpsVersionId === null ? {} : { mpsVersionId }),
    ...(plannedYear === null ? {} : { plannedYear }),
    ...(plannedMonth === null ? {} : { plannedMonth }),
  });
  const columns = usePlannedBatchGridColumns(t, () => {
    void batches.refetch();
  });
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(batches, statusCode !== '' || mpsIdText !== '' || year !== '' || month !== '');
  return (
    <>
      <ListPage
        title={t('planning.plannedBatches.title')}
        {...(batches.isError ? { error: batches.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setStatusCode('');
          setYear('');
          setMonth('');
          setMpsIdText('');
          bump();
        }}
        empty={{
          icon: 'factory',
          title: t('planning.plannedBatches.empty.title'),
          text: t('planning.plannedBatches.empty.text'),
          cta: t('planning.plannedBatches.empty.cta'),
          ctaTo: '/planning/mps',
        }}
        filters={
          <FilterBar>
            <MpsPicker
              id="pln-pb-mps"
              label={t('planning.filterMps')}
              value={mpsIdText}
              onChange={(v) => {
                setMpsIdText(v);
                bump();
              }}
            />
            <MonthYearFields
              idPrefix="pln-pb"
              yearLabel={t('planning.year')}
              monthFieldLabel={t('planning.plannedMonth')}
              year={year}
              month={month}
              onYearChange={(value) => {
                setYear(value);
                bump();
              }}
              onMonthChange={(value) => {
                setMonth(value);
                bump();
              }}
            />
            <StatusFilter
              id="pln-pb-status"
              entityType={PLANNED_BATCH_ENTITY}
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<PlannedBatchListItemView>
          columns={columns}
          rows={batches.data?.items ?? []}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(batches)}
        />
      </ListPage>
    </>
  );
}
