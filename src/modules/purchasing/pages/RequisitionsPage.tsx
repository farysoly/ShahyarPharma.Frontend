import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  FilterBar,
  ListPage,
  SearchField,
  StatusFilter,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { useRequisitions, type PurchaseRequisitionSummaryView } from '../api';
import { RequisitionDetailsSheet } from '../components/requisitions/RequisitionDetailsSheet';
import { RequisitionFormDialog } from '../components/requisitions/RequisitionFormDialog';
import { useRequisitionGridColumns } from '../components/requisitions/requisitionGridColumns';
import { PURCHASING_PERMISSIONS } from '../permissions';

function integerSearch(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = Reflect.get(source, key);
  if (typeof raw === 'string') return parseIntegerText(raw);
  return typeof raw === 'number' ? raw : null;
}

export function RequisitionsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(PURCHASING_PERMISSIONS.requisitionManage);
  const searchId = integerSearch(useSearch({ strict: false }), 'id');
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [statusCode, setStatusCode] = useState('');
  const [selected, setSelected] = useState<number | null>(searchId);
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
    <ProvenanceProvider>
      <ListPage
        title={t('purchasing.requisitions.title')}
        actions={
          <>
            <ProvenanceToggle />
            <Can permission={PURCHASING_PERMISSIONS.requisitionManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('purchasing.requisitions.create')}
              </Button>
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
              entityType="Purchasing.PurchaseRequisition"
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
          loading={rows.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      <RequisitionDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <RequisitionFormDialog open={creating} onOpenChange={setCreating} requisition={null} />
    </ProvenanceProvider>
  );
}
