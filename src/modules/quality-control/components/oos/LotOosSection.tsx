import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { Alert } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGridLoading } from '../../../../shared/list';
import { useOosList, type OosView } from '../../api';
import { staticGrid } from '../../staticGrid';
import { OosDetailsSheet } from './OosDetailsSheet';
import { useOosGridColumns } from './oosGridColumns';

export function LotOosSection({ lotId }: { readonly lotId: number }) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const list = useOosList({ lotId, page: 1, pageSize: 100 });
  const columns = useOosGridColumns(t);
  const items = list.data?.items ?? [];
  return (
    <section className="grid gap-2">
      <h2 className="font-semibold">{t('qc.oos.title')}</h2>
      {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
      <DataGrid<OosView>
        columns={columns}
        rows={items}
        total={list.data?.total ?? items.length}
        query={staticGrid(list.data?.total ?? items.length)}
        onQueryChange={() => undefined}
        rowId={(r) => String(r.id)}
        loading={useGridLoading(list)}
        onRowClicked={(r) => {
          setSelectedId(r.id);
        }}
      />
      <OosDetailsSheet
        id={selectedId}
        onClose={() => {
          setSelectedId(null);
        }}
      />
    </section>
  );
}
