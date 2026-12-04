import { formatInteger } from '@shahyar/lib';
import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { useDebouncedValue } from '@shahyar/hooks';
import { Alert, Button, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useBoms, type BomSummaryView } from '../api';
import { BomFormDialog } from '../components/boms/BomFormDialog';
import { useBomGridColumns } from '../components/boms/bomGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function BomsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'itemCode' });
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const searchTerm = useDebouncedValue(search.trim());
  const boms = useBoms({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
  });
  const columns = useBomGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('masterData.boms.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={MASTER_DATA_PERMISSIONS.bomManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.bom.create')}
              </Button>
            </Can>
          </div>
        </div>
        {boms.isError && <Alert variant="destructive">{problemMessage(boms.error)}</Alert>}
        <DataGrid<BomSummaryView>
          columns={columns}
          rows={boms.data?.items}
          total={boms.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={boms.isFetching}
          onRowClicked={(b) => {
            void navigate({ to: '/master-data/boms/$bomId', params: { bomId: formatInteger(b.id) } });
          }}
          toolbar={
            <Input
              aria-label={t('app.search')}
              placeholder={t('app.search')}
              className="w-56"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setQuery((q) => ({ ...q, page: 1 }));
              }}
            />
          }
        />
      </div>
      <BomFormDialog open={creating} onOpenChange={setCreating} bom={null} />
    </ProvenanceProvider>
  );
}
