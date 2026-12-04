import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { SelectField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { useDebouncedValue } from '@shahyar/hooks';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useLocations, type LocationView } from '../api';
import { LocationActiveDialog } from '../components/locations/LocationActiveDialog';
import { LocationFormDialog } from '../components/locations/LocationFormDialog';
import { useLocationGridColumns } from '../components/locations/locationGridColumns';
import { INVENTORY_PERMISSIONS } from '../permissions';

export function LocationsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const [search, setSearch] = useState('');
  const [zoneCode, setZoneCode] = useState('');
  const [active, setActive] = useState('');
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<LocationView | null>(null);
  const [toggling, setToggling] = useState<LocationView | null>(null);
  const searchTerm = useDebouncedValue(search.trim());
  const locations = useLocations({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(zoneCode === '' ? {} : { zoneCode }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useLocationGridColumns(t);
  const resetPage = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('inventory.locations.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={INVENTORY_PERMISSIONS.locationManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('inventory.locations.create')}
              </Button>
            </Can>
          </div>
        </div>
        {locations.isError && <Alert variant="destructive">{problemMessage(locations.error)}</Alert>}
        <DataGrid<LocationView>
          columns={columns}
          rows={locations.data?.items}
          total={locations.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={locations.isFetching}
          onRowClicked={(r) => {
            setEditing(r);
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
                <LookupSelect
                  id="loc-filter-zone"
                  label={t('inventory.locations.zone')}
                  typeCode="zones"
                  value={zoneCode}
                  onChange={(v) => {
                    setZoneCode(v);
                    resetPage();
                  }}
                />
              </div>
              <div className="w-40">
                <SelectField
                  id="loc-filter-active"
                  label={t('inventory.locations.active')}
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
      <LocationFormDialog open={creating} onOpenChange={setCreating} location={null} />
      <LocationFormDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        location={editing}
      />
      <Can permission={INVENTORY_PERMISSIONS.locationManage}>
        {editing !== null && (
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setToggling(editing);
              }}
            >
              {editing.isActive ? t('inventory.locations.deactivate') : t('inventory.locations.activate')}
            </Button>
          </div>
        )}
      </Can>
      <LocationActiveDialog
        location={toggling}
        onOpenChange={(open) => {
          if (!open) setToggling(null);
        }}
      />
    </ProvenanceProvider>
  );
}
