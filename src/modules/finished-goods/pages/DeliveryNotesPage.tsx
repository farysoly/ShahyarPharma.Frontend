import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { useCan } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FilterBar, ListPage, StatusFilter, useListQueryState } from '../../../shared/list';
import { useDeliveryNotes, type DeliveryNoteListItem } from '../api';
import { useDeliveryNoteGridColumns } from '../components/delivery/deliveryNoteGridColumns';
import { FINISHED_GOODS_PERMISSIONS } from '../permissions';

export function DeliveryNotesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canViewExit = useCan(FINISHED_GOODS_PERMISSIONS.exitView);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const rows = useDeliveryNotes({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode === '' ? {} : { statusCode }),
  });
  const columns = useDeliveryNoteGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, statusCode !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('fg.delivery.listTitle')}
        actions={<ProvenanceToggle />}
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setStatusCode('');
          bump();
        }}
        empty={{
          icon: 'truck',
          title: t('fg.delivery.empty.title'),
          text: canViewExit ? t('fg.delivery.empty.text') : t('list.empty.askAdmin'),
          ...(canViewExit
            ? {
                cta: t('fg.delivery.empty.cta'),
                ctaTo: '/finished-goods/exit-requests',
              }
            : {}),
        }}
        filters={
          <FilterBar>
            <StatusFilter
              id="fg-dn-status"
              entityType="FinishedGoods.DeliveryNote"
              value={statusCode}
              onChange={(value) => {
                setStatusCode(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <DataGrid<DeliveryNoteListItem>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={rows.isFetching}
          onRowClicked={(r) => {
            void navigate({
              to: '/finished-goods/delivery-notes/$deliveryNoteId',
              params: { deliveryNoteId: formatInteger(r.id) },
            });
          }}
        />
      </ListPage>
    </ProvenanceProvider>
  );
}
