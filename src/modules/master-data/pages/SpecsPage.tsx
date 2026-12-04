import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSpecs, type SpecSummaryView } from '../api';
import { ItemPicker } from '../components/ItemPicker';
import { SpecDetailsSheet } from '../components/specs/SpecDetailsSheet';
import { SpecFormDialog } from '../components/specs/SpecFormDialog';
import { useSpecGridColumns } from '../components/specs/specGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function SpecsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'itemCode' });
  const [itemId, setItemId] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const itemIdNum = parseIntegerText(itemId);
  const specs = useSpecs({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(itemIdNum === null ? {} : { itemId: itemIdNum }),
  });
  const columns = useSpecGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('masterData.specs.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={MASTER_DATA_PERMISSIONS.specManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.spec.create')}
              </Button>
            </Can>
          </div>
        </div>
        {specs.isError && <Alert variant="destructive">{problemMessage(specs.error)}</Alert>}
        <DataGrid<SpecSummaryView>
          columns={columns}
          rows={specs.data?.items}
          total={specs.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => formatInteger(r.id)}
          loading={specs.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
          toolbar={
            <div className="w-72">
              <ItemPicker
                id="md-specs-filter-item"
                label={t('masterData.spec.item')}
                value={itemId}
                onChange={(v) => {
                  setItemId(v);
                  setQuery((q) => ({ ...q, page: 1 }));
                }}
              />
            </div>
          }
        />
      </div>
      <SpecDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <SpecFormDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
