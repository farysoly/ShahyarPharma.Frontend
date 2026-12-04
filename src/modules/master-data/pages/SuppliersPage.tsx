import { formatInteger } from '@shahyar/lib';
import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { SelectField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { useDebouncedValue } from '@shahyar/hooks';
import { Alert, Button, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSuppliers, type SupplierView } from '../api';
import { SupplierDetailsSheet } from '../components/suppliers/SupplierDetailsSheet';
import { SupplierFormDialog } from '../components/suppliers/SupplierFormDialog';
import { useSupplierGridColumns } from '../components/suppliers/supplierGridColumns';
import { MASTER_DATA_PERMISSIONS } from '../permissions';

export function SuppliersPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const [search, setSearch] = useState('');
  const [active, setActive] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const searchTerm = useDebouncedValue(search.trim());
  const suppliers = useSuppliers({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useSupplierGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('masterData.suppliers.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={MASTER_DATA_PERMISSIONS.supplierManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('masterData.supplier.create')}
              </Button>
            </Can>
          </div>
        </div>
        {suppliers.isError && <Alert variant="destructive">{problemMessage(suppliers.error)}</Alert>}
        <DataGrid<SupplierView>
          columns={columns}
          rows={suppliers.data?.items}
          total={suppliers.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => formatInteger(r.id)}
          loading={suppliers.isFetching}
          onRowClicked={(r) => {
            setSelected(r.id);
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
                  resetPage();
                }}
              />
              <div className="w-40">
                <SelectField
                  id="md-suppliers-active"
                  label={t('masterData.status')}
                  placeholder={t('app.all')}
                  options={[
                    { value: 'true', label: t('app.active') },
                    { value: 'false', label: t('app.inactive') },
                  ]}
                  value={active}
                  onChange={(v) => {
                    setActive(v);
                    resetPage();
                  }}
                />
              </div>
            </>
          }
        />
      </div>
      <SupplierDetailsSheet
        id={selected}
        onClose={() => {
          setSelected(null);
        }}
      />
      <SupplierFormDialog open={creating} onOpenChange={setCreating} supplier={null} />
    </ProvenanceProvider>
  );
}
