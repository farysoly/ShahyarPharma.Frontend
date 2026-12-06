import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { parseIntegerText } from '@shahyar/lib';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { LotPicker } from '../../../shared/pickers';
import { useOosList, type OosView } from '../api';
import { OosDetailsSheet } from '../components/oos/OosDetailsSheet';
import { useOosGridColumns } from '../components/oos/oosGridColumns';

export function OosListPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [lotId, setLotId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const lotFilter = parseIntegerText(lotId.trim());
  const rows = useOosList({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(lotFilter === null ? {} : { lotId: lotFilter }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useOosGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, lotId !== '' || statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('qc.oos.title')}
        actions={<ProvenanceToggle />}
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setLotId('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'exclamation',
          title: t('qc.oos.empty.title'),
          text: t('qc.oos.empty.text'),
        }}
        filters={
          <FilterBar>
            <div className="w-40 shrink-0">
              <LotPicker
                id="oos-lot-filter"
                label={t('qc.oos.lot')}
                value={lotId}
                onChange={(value) => {
                  setLotId(value);
                  bump();
                }}
              />
            </div>
            <StatusFilter
              id="oos-status"
              entityType="QualityControl.Oos"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<OosView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={rows.isFetching}
          onRowClicked={(r) => {
            setSelectedId(r.id);
          }}
        />
      </ListPage>
      <OosDetailsSheet
        id={selectedId}
        onClose={() => {
          setSelectedId(null);
        }}
      />
    </ProvenanceProvider>
  );
}
