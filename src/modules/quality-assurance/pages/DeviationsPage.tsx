import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { useDeviations, type DeviationListItem } from '../api';
import { DeviationFormDialog } from '../components/deviations/DeviationFormDialog';
import { useDeviationGridColumns } from '../components/deviations/deviationGridColumns';
import { PendingIpqcPanel } from '../components/deviations/PendingIpqcPanel';
import { QUALITY_ASSURANCE_PERMISSIONS } from '../permissions';

export function DeviationsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canCreate = useCan(QUALITY_ASSURANCE_PERMISSIONS.deviationManage);
  const [tab, setTab] = useState<'list' | 'pending'>('list');
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const [creating, setCreating] = useState(false);
  const rows = useDeviations({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useDeviationGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const onList = tab === 'list';
  const list = useListQueryState(rows, statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('qa.deviations.title')}
        actions={
          <>
            <Button
              variant={tab === 'list' ? 'default' : 'outline'}
              onClick={() => {
                setTab('list');
              }}
            >
              {t('qa.deviations.listTab')}
            </Button>
            <Button
              variant={tab === 'pending' ? 'default' : 'outline'}
              onClick={() => {
                setTab('pending');
              }}
            >
              {t('qa.deviations.pendingTab')}
            </Button>
            <ProvenanceToggle />
            <Can permission={QUALITY_ASSURANCE_PERMISSIONS.deviationManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('qa.deviations.create')}
              </Button>
            </Can>
          </>
        }
        {...(onList && rows.isError ? { error: rows.error } : {})}
        isLoading={onList && list.isLoading}
        isEmpty={onList && list.isEmpty}
        isFilteredEmpty={onList && list.isFilteredEmpty}
        onClearFilters={() => {
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'bell',
          title: t('qa.deviations.empty.title'),
          text: canCreate ? t('qa.deviations.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('qa.deviations.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {}),
        }}
        {...(onList
          ? {
              filters: (
                <FilterBar>
                  <StatusFilter
                    id="qa-dev-status"
                    entityType="QualityAssurance.Deviation"
                    value={statusCode}
                    onChange={(value) => {
                      setStatusCode(value);
                      bump();
                    }}
                  />
                </FilterBar>
              ),
            }
          : {})}
      >
        {tab === 'pending' ? (
          <PendingIpqcPanel />
        ) : (
          <DataGrid<DeviationListItem>
            columns={columns}
            rows={rows.data?.items}
            total={list.total}
            query={query}
            onQueryChange={setQuery}
            rowId={(r) => String(r.id)}
            loading={rows.isFetching}
            onRowClicked={(r) => {
              void navigate({
                to: '/quality-assurance/deviations/$deviationId',
                params: { deviationId: String(r.id) },
              });
            }}
          />
        )}
      </ListPage>
      <DeviationFormDialog open={creating} onOpenChange={setCreating} />
    </ProvenanceProvider>
  );
}
