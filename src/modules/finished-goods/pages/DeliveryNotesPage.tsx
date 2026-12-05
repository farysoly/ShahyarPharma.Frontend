import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { formatInteger } from '@shahyar/lib';
import { Alert, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDeliveryNotes, type DeliveryNoteListItem } from '../api';
import { useDeliveryNoteGridColumns } from '../components/delivery/deliveryNoteGridColumns';

export function DeliveryNotesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const list = useDeliveryNotes({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useDeliveryNoteGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('fg.delivery.listTitle')}</h1>
          <ProvenanceToggle />
        </div>
        {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
        <DataGrid<DeliveryNoteListItem>
          columns={columns}
          rows={list.data?.items}
          total={list.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={list.isFetching}
          onRowClicked={(r) => {
            void navigate({
              to: '/finished-goods/delivery-notes/$deliveryNoteId',
              params: { deliveryNoteId: formatInteger(r.id) },
            });
          }}
          toolbar={
            <Input
              aria-label={t('fg.exitRequests.status')}
              placeholder={t('fg.exitRequests.status')}
              className="w-40 font-mono"
              dir="ltr"
              value={statusCode}
              onChange={(e) => {
                setStatusCode(e.target.value);
                setQuery((q) => ({ ...q, page: 1 }));
              }}
            />
          }
        />
      </div>
    </ProvenanceProvider>
  );
}
