import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
import { FilterBar, ListPage, StatusFilter, useGridLoading, useListQueryState } from '../../../shared/list';
import { ItemPicker } from '../../../shared/pickers';
import { CreateButton } from '../../../shared/ui';
import { useSpecs, type SpecSummaryView } from '../api';
import { SpecDetailsSheet } from '../components/specs/SpecDetailsSheet';
import { SpecFormDialog } from '../components/specs/SpecFormDialog';
import { useSpecGridColumns } from '../components/specs/specGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function SpecsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(MASTER_DATA_PERMISSIONS.specManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'itemCode' });
  const [itemId, setItemId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const itemIdNum = parseIntegerText(itemId);
  const specs = useSpecs({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(itemIdNum === null ? {} : { itemId: itemIdNum }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useSpecGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(specs, itemId !== '' || statusCode !== '');
  return (
    <>
      <ListPage
        title={t('masterData.specs.title')}
        actions={
          <>
            <Can permission={MASTER_DATA_PERMISSIONS.specManage}>
              <CreateButton
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.spec.create')}
              </CreateButton>
            </Can>
          </>
        }
        {...(specs.isError ? { error: specs.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setItemId('');
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'beaker',
          title: t('masterData.specs.empty.title'),
          text: canCreate ? t('masterData.specs.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('masterData.spec.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {}),
        }}
        filters={
          <FilterBar>
            <div className="w-72 shrink-0">
              <ItemPicker
                id="md-specs-filter-item"
                label={t('masterData.spec.item')}
                value={itemId}
                onChange={(value) => {
                  setItemId(value);
                  bump();
                }}
              />
            </div>
            <StatusFilter
              id="md-specs-status"
              entityType="MasterData.Spec"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<SpecSummaryView>
          columns={columns}
          rows={specs.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => toIdValue(r.id)}
          loading={useGridLoading(specs)}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
        />
      </ListPage>
      <SpecDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <SpecFormDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
