import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { SelectField } from '@shahyar/form-fields';
import { Can, useCan } from '@shahyar/gmp';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { ItemPicker, MANUFACTURED_ITEM_TYPE_CODES } from '../../../shared/pickers';
import { useApprovedSources, useSuppliers, type ApprovedSourceView } from '../api';
import { ApprovedSourceDetailsSheet } from '../components/approved-sources/ApprovedSourceDetailsSheet';
import { ApprovedSourceFormDialog } from '../components/approved-sources/ApprovedSourceFormDialog';
import { useApprovedSourceGridColumns } from '../components/approved-sources/approvedSourceGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function ApprovedSourcesPage() {
  const { t } = useTranslation();
  const canCreate = useCan(MASTER_DATA_PERMISSIONS.supplierManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'itemCode' });
  const [itemId, setItemId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const itemIdNum = parseIntegerText(itemId);
  const supplierIdNum = parseIntegerText(supplierId);
  const suppliers = useSuppliers({ page: 1, pageSize: 100, sort: 'code' });
  const sources = useApprovedSources({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(itemIdNum === null ? {} : { itemId: itemIdNum }),
    ...(supplierIdNum === null ? {} : { supplierId: supplierIdNum }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useApprovedSourceGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(sources, itemId !== '' || supplierId !== '' || statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('masterData.approvedSources.title')}
        actions={
          <>
            <ProvenanceToggle />
            <Can permission={MASTER_DATA_PERMISSIONS.supplierManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.asl.create')}
              </Button>
            </Can>
          </>
        }
        {...(sources.isError ? { error: sources.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setItemId('');
          setSupplierId('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'shield',
          title: t('masterData.asl.empty.title'),
          text: canCreate ? t('masterData.asl.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('masterData.asl.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {}),
        }}
        filters={
          <FilterBar>
            <div className="w-64 shrink-0">
              <SelectField
                id="md-asl-filter-supplier"
                label={t('masterData.asl.supplier')}
                placeholder={t('app.all')}
                options={(suppliers.data?.items ?? []).map((s) => ({
                  value: formatInteger(s.id),
                  label: s.code === null || s.code === '' ? s.name : `${s.code} — ${s.name}`,
                }))}
                value={supplierId}
                onChange={(value) => {
                  setSupplierId(value);
                  bump();
                }}
              />
            </div>
            <div className="w-72 shrink-0">
              <ItemPicker
                id="md-asl-filter-item"
                label={t('masterData.asl.item')}
                value={itemId}
                excludeItemTypeCodes={MANUFACTURED_ITEM_TYPE_CODES}
                onChange={(value) => {
                  setItemId(value);
                  bump();
                }}
              />
            </div>
            <StatusFilter
              id="md-asl-status"
              entityType="MasterData.ApprovedSource"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<ApprovedSourceView>
          columns={columns}
          rows={sources.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => formatInteger(r.id)}
          loading={sources.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      <ApprovedSourceDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <ApprovedSourceFormDialog open={creating} onOpenChange={setCreating} source={null} />
    </ProvenanceProvider>
  );
}
