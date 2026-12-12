import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useGridLoading, useListQueryState } from '../../../shared/list';
import { useIpqcDecisions, type IpqcDecisionView } from '../api';
import { IpqcDecisionForm } from '../components/decisions/IpqcDecisionForm';
import { useDecisionGridColumns } from '../components/decisions/decisionGridColumns';

export function IpqcDecisionsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const [decisionId, setDecisionId] = useState<number | null>(null);
  const rows = useIpqcDecisions({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useDecisionGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, statusCode !== '');
  return (
    <>
      <ListPage
        title={t('ipqc.decisions.title')}
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'clipboard',
          title: t('ipqc.decisions.empty.title'),
          text: t('ipqc.decisions.empty.text'),
          cta: t('ipqc.decisions.empty.cta'),
          ctaTo: '/ipqc/queue',
        }}
        filters={
          <FilterBar>
            <StatusFilter
              id="ipqc-dec-status"
              entityType="Ipqc.Decision"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<IpqcDecisionView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(rows)}
          onRowClicked={(row) => {
            setDecisionId(row.id);
          }}
        />
      </ListPage>
      {decisionId !== null && (
        <IpqcDecisionForm
          decisionId={decisionId}
          onClose={() => {
            setDecisionId(null);
          }}
        />
      )}
    </>
  );
}
