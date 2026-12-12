import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSearchSelectedId } from '../../../shared/ids';
import {
  FilterBar,
  ListPage,
  SearchField,
  StatusFilter,
  useGridLoading,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { useRequisitions, type PurchaseRequisitionSummaryView } from '../api';
import { RequisitionDetailsSheet } from '../components/requisitions/RequisitionDetailsSheet';
import { RequisitionFormDialog } from '../components/requisitions/RequisitionFormDialog';
import { useRequisitionGridColumns } from '../components/requisitions/requisitionGridColumns';
import { PURCHASE_REQUISITION_ENTITY, PURCHASING_PERMISSIONS } from '../permissions';

export function RequisitionsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(PURCHASING_PERMISSIONS.requisitionManage);
  const selectedId = useSearchSelectedId();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const rows = useRequisitions({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useRequisitionGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, searchOn || statusCode !== '');
  return (
    <>
      <ListPage
        title={t('purchasing.requisitions.title')}
        actions={
          <>
            <Can permission={PURCHASING_PERMISSIONS.requisitionManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('purchasing.requisitions.create')}
              </CreateButton>
            </Can>
          </>
        }
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'cart',
          title: t('purchasing.requisitions.empty.title'),
          text: canCreate ? t('purchasing.requisitions.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('purchasing.requisitions.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {}),
        }}
        filters={
          <FilterBar>
            <SearchField
              value={term}
              onChange={(value) => {
                setTerm(value);
                bump();
              }}
            />
            <StatusFilter
              id="pr-status"
              entityType={PURCHASE_REQUISITION_ENTITY}
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<PurchaseRequisitionSummaryView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(rows)}
          onRowClicked={(r) => {
            selectedId.setId(r.id);
          }}
        />
      </ListPage>
      <RequisitionDetailsSheet
        id={selectedId.id}
        onClose={() => {
          selectedId.setId(null);
        }}
      />
      <RequisitionFormDialog open={creating} onOpenChange={setCreating} requisition={null} />
    </>
  );
}
