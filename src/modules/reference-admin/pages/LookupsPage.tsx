import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { SelectField } from '@shahyar/form-fields';
import { Can, StatusBadge, useCan } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../shared/labels';
import { FilterBar, ListPage, useGridLoading, useListQueryState } from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import {
  useActivateLookupItem,
  useDeactivateLookupItem,
  useLookupCatalog,
  useLookupTypes,
  type LookupEntryView,
} from '../api';
import { LookupItemFormDialog } from '../components/LookupItemFormDialog';
import { ReasonDialog } from '../components/ReasonDialog';
import { REFERENCE_ADMIN_PERMISSIONS } from '../permissions';

export function LookupsPage() {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const canCreate = useCan(REFERENCE_ADMIN_PERMISSIONS.lookupsManage);
  const types = useLookupTypes();
  const [typeCode, setTypeCode] = useState('');
  const selected = types.data?.find((x) => x.code === typeCode) ?? types.data?.[0];
  const effectiveType = selected?.code ?? '';
  const lookup = useLookupCatalog(effectiveType);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 50, sort: 'sortOrder' });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<LookupEntryView | null>(null);
  const [toggling, setToggling] = useState<LookupEntryView | null>(null);
  const activate = useActivateLookupItem();
  const deactivate = useDeactivateLookupItem();
  const items = useMemo(() => lookup.data?.items ?? [], [lookup.data]);
  const pageItems = useMemo(() => {
    const start = (query.page - 1) * query.pageSize;
    return items.slice(start, start + query.pageSize);
  }, [items, query.page, query.pageSize]);
  const typeOptions = useMemo(
    () =>
      (types.data ?? []).map((x) => {
        const named = label('lookupType', x.code);
        return { value: x.code, label: named === x.code ? x.titleFa : named };
      }),
    [label, types.data],
  );
  const columns = useMemo(
    () => [
      { field: 'code' as const, headerName: t('ref.lookups.code'), cellClass: 'font-mono' },
      {
        colId: 'labelFa',
        headerName: t('ref.lookups.labelFa'),
        cellRenderer: (p: { data?: LookupEntryView | undefined }) => {
          const code = p.data?.code;
          if (p.data === undefined || code === undefined) return null;
          if (effectiveType === 'planParams') {
            const named = label('planningParam', code);
            return named === code ? p.data.labels.fa : named;
          }
          return p.data.labels.fa;
        },
      },
      { field: 'sortOrder' as const, headerName: t('ref.lookups.sortOrder') },
      {
        field: 'isActive' as const,
        headerName: t('identity.users.status'),
        cellRenderer: (p: { data?: LookupEntryView | undefined }) =>
          p.data === undefined ? null : <StatusBadge isActive={p.data.isActive} />,
      },
    ],
    [effectiveType, label, t],
  );
  const readOnly = selected?.isReadOnly ?? false;
  const toggleItem = editing === null || editing.isSystem || editing.id === null ? null : editing;
  const list = useListQueryState(
    {
      isPending: types.isPending || lookup.isPending,
      isError: types.isError || lookup.isError,
      data: { total: items.length },
    },
    false,
  );
  const onTypeChange = (value: string) => {
    setTypeCode(value);
    setQuery((q) => ({ ...q, page: 1 }));
    setEditing(null);
  };
  const typeSelect = (
    <div className="w-56 shrink-0">
      <SelectField
        id="ref-lu-type"
        label={t('ref.lookups.types')}
        value={effectiveType}
        options={typeOptions}
        onChange={onTypeChange}
      />
    </div>
  );
  const canAdd = canCreate && !readOnly && effectiveType !== '';
  return (
    <>
      {readOnly ? <Alert variant="warning">{t('ref.lookups.readOnly')}</Alert> : null}
      <ListPage
        title={t('ref.lookups.title')}
        actions={
          <>
            {list.isEmpty ? typeSelect : null}
            <Can permission={REFERENCE_ADMIN_PERMISSIONS.lookupsManage}>
              <CreateButton
                disabled={readOnly || effectiveType === ''}
                onClick={() => {
                  setEditing(null);
                  setCreating(true);
                }}
              >
                {t('ref.lookups.create')}
              </CreateButton>
            </Can>
          </>
        }
        {...(types.isError ? { error: types.error } : lookup.isError ? { error: lookup.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => undefined}
        empty={{
          icon: 'book',
          title: t('ref.lookups.empty.title'),
          text: canAdd ? t('ref.lookups.empty.text') : t('list.empty.askAdmin'),
          ...(canAdd
            ? {
                cta: t('ref.lookups.create'),
                onCta: () => {
                  setEditing(null);
                  setCreating(true);
                },
              }
            : {}),
        }}
        filters={<FilterBar>{typeSelect}</FilterBar>}
      >
        <DataGrid<LookupEntryView>
          columns={columns}
          rows={pageItems}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => r.code}
          loading={useGridLoading(lookup)}
          onRowClicked={(r) => {
            if (readOnly || r.id === null) return;
            setCreating(false);
            setEditing(r);
          }}
        />
        <Can permission={REFERENCE_ADMIN_PERMISSIONS.lookupsManage}>
          {toggleItem !== null && (
            <Button
              variant="outline"
              className="w-fit"
              onClick={() => {
                setToggling(toggleItem);
              }}
            >
              {toggleItem.isActive ? t('ref.lookups.deactivate') : t('ref.lookups.activate')}
            </Button>
          )}
        </Can>
      </ListPage>
      <LookupItemFormDialog
        key={editing === null ? 'new' : editing.code}
        open={!readOnly && (creating || editing !== null)}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setEditing(null);
          }
        }}
        typeCode={effectiveType}
        item={editing}
      />
      <ReasonDialog
        open={toggling !== null}
        onOpenChange={(open) => {
          if (!open) setToggling(null);
        }}
        title={toggling?.isActive === true ? t('ref.lookups.deactivate') : t('ref.lookups.activate')}
        pending={activate.isPending || deactivate.isPending}
        error={activate.error ?? deactivate.error}
        onConfirm={(changeReason) => {
          if (toggling?.id === null || toggling?.id === undefined || toggling.rowVersion === null) return;
          const req = { id: toggling.id, rowVersion: toggling.rowVersion, body: { changeReason } };
          const done = () => {
            setToggling(null);
          };
          if (toggling.isActive) deactivate.mutate(req, { onSuccess: done });
          else activate.mutate(req, { onSuccess: done });
        }}
      />
    </>
  );
}
