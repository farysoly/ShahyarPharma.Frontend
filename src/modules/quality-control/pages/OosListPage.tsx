import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { IntegerField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader, SectionCard } from '../../../shared/ui';
import { useOosList, type OosView } from '../api';
import { OosDetailsSheet } from '../components/oos/OosDetailsSheet';
import { useOosGridColumns } from '../components/oos/oosGridColumns';

export function OosListPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [lotId, setLotId] = useState('');
  const [statusCode, setStatusCode] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const lotFilter = parseIntegerText(lotId.trim());
  const list = useOosList({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(lotFilter === null ? {} : { lotId: lotFilter }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useOosGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <PageHeader title={t('qc.oos.title')} actions={<ProvenanceToggle />} />
        {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
        <SectionCard>
          <DataGrid<OosView>
            columns={columns}
            rows={list.data?.items}
            total={list.data?.total ?? 0}
            query={query}
            onQueryChange={setQuery}
            rowId={(r) => String(r.id)}
            loading={list.isFetching}
            onRowClicked={(r) => {
              setSelectedId(r.id);
            }}
            toolbar={
              <>
                <div className="w-40">
                  <IntegerField
                    id="oos-lot-filter"
                    label={t('qc.oos.lot')}
                    value={lotId}
                    onChange={(v) => {
                      setLotId(v);
                      resetPage();
                    }}
                  />
                </div>
                <Input
                  aria-label={t('qc.oos.status')}
                  placeholder={t('qc.oos.status')}
                  className="w-40 font-mono"
                  dir="ltr"
                  value={statusCode}
                  onChange={(e) => {
                    setStatusCode(e.target.value);
                    resetPage();
                  }}
                />
              </>
            }
          />
        </SectionCard>
      </div>
      <OosDetailsSheet
        id={selectedId}
        onClose={() => {
          setSelectedId(null);
        }}
      />
    </ProvenanceProvider>
  );
}
