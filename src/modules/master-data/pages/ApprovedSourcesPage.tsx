import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { SelectField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useApprovedSources, useSuppliers, type ApprovedSourceView } from '../api';
import { ApprovedSourceDetailsSheet } from '../components/approved-sources/ApprovedSourceDetailsSheet';
import { ApprovedSourceFormDialog } from '../components/approved-sources/ApprovedSourceFormDialog';
import { useApprovedSourceGridColumns } from '../components/approved-sources/approvedSourceGridColumns';
import { ItemPicker } from '../components/ItemPicker';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function ApprovedSourcesPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'itemCode' });
  const [itemId, setItemId] = useState('');
  const [supplierId, setSupplierId] = useState('');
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
  });
  const columns = useApprovedSourceGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('masterData.approvedSources.title')}</h1>
          <div className="flex gap-2">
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
          </div>
        </div>
        {sources.isError && <Alert variant="destructive">{problemMessage(sources.error)}</Alert>}
        <DataGrid<ApprovedSourceView>
          columns={columns}
          rows={sources.data?.items}
          total={sources.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => formatInteger(r.id)}
          loading={sources.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
          }}
          toolbar={
            <>
              <div className="w-64">
                <SelectField
                  id="md-asl-filter-supplier"
                  label={t('masterData.asl.supplier')}
                  placeholder={t('app.all')}
                  options={(suppliers.data?.items ?? []).map((s) => ({
                    value: formatInteger(s.id),
                    label: s.code === null || s.code === '' ? s.name : `${s.code} — ${s.name}`,
                  }))}
                  value={supplierId}
                  onChange={(v) => {
                    setSupplierId(v);
                    setQuery((q) => ({ ...q, page: 1 }));
                  }}
                />
              </div>
              <div className="w-72">
                <ItemPicker
                  id="md-asl-filter-item"
                  label={t('masterData.asl.item')}
                  value={itemId}
                  onChange={(v) => {
                    setItemId(v);
                    setQuery((q) => ({ ...q, page: 1 }));
                  }}
                />
              </div>
            </>
          }
        />
      </div>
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
