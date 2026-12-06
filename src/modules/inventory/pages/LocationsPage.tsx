import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { LookupSelect } from '@shahyar/reference';
import { Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ActiveFilter,
  FilterBar,
  ListPage,
  SearchField,
  useListQueryState,
  useListSearch,
} from '../../../shared/list';
import { useLocations, type LocationView } from '../api';
import { LocationActiveDialog } from '../components/locations/LocationActiveDialog';
import { LocationFormDialog } from '../components/locations/LocationFormDialog';
import { useLocationGridColumns } from '../components/locations/locationGridColumns';
import { INVENTORY_PERMISSIONS } from '../permissions';

export function LocationsPage() {
  const { t } = useTranslation();
  const canCreate = useCan(INVENTORY_PERMISSIONS.locationManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'code' });
  const { term, setTerm, search, isActive: searchOn } = useListSearch();
  const [zoneCode, setZoneCode] = useState('');
  const [active, setActive] = useState('');
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<LocationView | null>(null);
  const [toggling, setToggling] = useState<LocationView | null>(null);
  const rows = useLocations({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(search === '' ? {} : { search }),
    ...(zoneCode === '' ? {} : { zoneCode }),
    ...(active === '' ? {} : { isActive: active === 'true' }),
  });
  const columns = useLocationGridColumns(t);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, searchOn || zoneCode !== '' || active !== '');
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('inventory.locations.title')}
        actions={
          <>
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
          </>
        }
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setTerm('');
          setZoneCode('');
          setActive('');
          bump();
        }}
        empty={{
          icon: 'mapPin',
          title: t('inventory.locations.empty.title'),
          text: canCreate ? t('inventory.locations.empty.text') : t('list.empty.askAdmin'),
          ...(canCreate
            ? {
                cta: t('inventory.locations.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {}),
        }}
        filters={
          <FilterBar>
            <SearchField
              value={term}
              onChange={(value) => {
                setTerm(value);
                bump();
              }}
            />
            <div className="w-40 shrink-0">
              <LookupSelect
                id="loc-filter-zone"
                label={t('inventory.locations.zone')}
                typeCode="zones"
                value={zoneCode}
                onChange={(value) => {
                  setZoneCode(value);
                  bump();
                }}
              />
            </div>
            <ActiveFilter
              id="loc-filter-active"
              value={active}
              onChange={(value) => {
                setActive(value);
                bump();
              }}
            />
          </FilterBar>
        }
      >
        <>
          <DataGrid<LocationView>
            columns={columns}
            rows={rows.data?.items}
            total={list.total}
            query={query}
            onQueryChange={setQuery}
            rowId={(r) => String(r.id)}
            loading={rows.isFetching}
            onRowClicked={(r) => {
              setEditing(r);
            }}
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
        </>
      </ListPage>
      <LocationFormDialog open={creating} onOpenChange={setCreating} location={null} />
      <LocationFormDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        location={editing}
      />
      <LocationActiveDialog
        location={toggling}
        onOpenChange={(open) => {
          if (!open) setToggling(null);
        }}
      />
    </ProvenanceProvider>
  );
}
