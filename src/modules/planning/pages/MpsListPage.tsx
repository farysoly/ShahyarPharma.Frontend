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

import { PageHeader, SectionCard } from '../../../shared/ui';
import { useMpsList, type MpsVersionListItemView } from '../api';
import { CreateMpsDialog } from '../components/mps/CreateMpsDialog';
import { useMpsListGridColumns } from '../components/mps/mpsListGridColumns';
import { PLANNING_PERMISSIONS } from '../permissions';

export function MpsListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [search, setSearch] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const searchTerm = useDebouncedValue(search.trim());
  const list = useMpsList({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useMpsListGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <PageHeader
          title={t('planning.mps.title')}
          description={t('planning.mps.subtitle')}
          actions={
            <>
              <ProvenanceToggle />
              <Can permission={PLANNING_PERMISSIONS.mpsManage}>
                <Button
                  className="sp-btn-primary"
                  onClick={() => {
                    setCreating(true);
                  }}
                >
                  {t('planning.createMps')}
                </Button>
              </Can>
            </>
          }
        />
        {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
        {(list.data?.total ?? 0) === 0 && !list.isFetching && <p>{t('planning.noMps')}</p>}
        <SectionCard>
          <DataGrid<MpsVersionListItemView>
            columns={columns}
            rows={list.data?.items}
            total={list.data?.total ?? 0}
            query={query}
            onQueryChange={setQuery}
            rowId={(r) => String(r.id)}
            loading={list.isFetching}
            onRowClicked={(row) => {
              void navigate({ to: '/planning/mps/$mpsId', params: { mpsId: formatInteger(row.id) } });
            }}
            toolbar={
              <>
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
                <Input
                  aria-label={t('planning.filterStatus')}
                  placeholder={t('planning.filterStatus')}
                  className="w-40 font-mono"
                  dir="ltr"
                  value={statusCode}
                  onChange={(e) => {
                    setStatusCode(e.target.value);
                    setQuery((q) => ({ ...q, page: 1 }));
                  }}
                />
              </>
            }
          />
        </SectionCard>
      </div>
      <CreateMpsDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
