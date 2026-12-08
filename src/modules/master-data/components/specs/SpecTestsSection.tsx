import { formatInteger } from '@shahyar/lib';
import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import { useDeactivateSpecTest, type SpecDetailView, type SpecTestView } from '../../api';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { ReasonDialog } from '../ReasonDialog';
import { SpecTestFormDialog } from './SpecTestFormDialog';
import { useSpecTestGridColumns } from './specTestGridColumns';

export function SpecTestsSection({ spec }: { readonly spec: SpecDetailView }) {
  const { t } = useTranslation();
  const canAdd = useCan(MASTER_DATA_PERMISSIONS.specManage);
  const rows = spec.tests;
  const columns = useSpecTestGridColumns(t);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<SpecTestView | null>(null);
  const [deactivating, setDeactivating] = useState<SpecTestView | null>(null);
  const deactivate = useDeactivateSpecTest();
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="grid gap-1">
          <h3 className="text-xs font-semibold text-muted-foreground">{t('masterData.spec.tests')}</h3>
          <p className="max-w-xl text-xs text-muted-foreground">{t('masterData.spec.tests.hint')}</p>
        </div>
        <Can permission={MASTER_DATA_PERMISSIONS.specManage}>
          <Button
            variant="outline"
            size="sm"
            disabled={spec.isLocked}
            onClick={() => {
              setCreating(true);
            }}
          >
            {t('masterData.specTest.create')}
          </Button>
        </Can>
      </div>
      {spec.isLocked && <Alert variant="warning">{t('masterData.spec.lockedNotice')}</Alert>}
      <div className="overflow-hidden rounded-xl border bg-card">
        {rows.length === 0 ? (
          <EmptyState
            icon="beaker"
            title={t('masterData.spec.tests.empty.title')}
            text={t('masterData.spec.tests.empty.text')}
            {...(canAdd && !spec.isLocked
              ? {
                  cta: t('masterData.specTest.create'),
                  onCta: () => {
                    setCreating(true);
                  },
                }
              : {})}
          />
        ) : (
          <>
            <DataGrid<SpecTestView>
              columns={columns}
              rows={rows}
              total={rows.length}
              query={staticGrid(rows.length)}
              onQueryChange={() => undefined}
              rowId={(r) => formatInteger(r.id)}
              loading={false}
              onRowClicked={(r) => {
                setEditing(r);
              }}
            />
            <p className="border-t px-4 py-2 text-xs text-muted-foreground">
              {t('masterData.spec.tests.clickToEdit')}
            </p>
          </>
        )}
      </div>
      <SpecTestFormDialog open={creating} onOpenChange={setCreating} spec={spec} test={null} />
      {editing !== null && (
        <SpecTestFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          spec={spec}
          test={editing}
          {...(editing.isActive && !spec.isLocked
            ? {
                onDeactivate: () => {
                  setDeactivating(editing);
                  setEditing(null);
                },
              }
            : {})}
        />
      )}
      <ReasonDialog
        open={deactivating !== null}
        onOpenChange={(open) => {
          if (!open) setDeactivating(null);
        }}
        title={t('masterData.specTest.deactivate')}
        pending={deactivate.isPending}
        error={deactivate.error}
        onConfirm={(changeReason) => {
          if (deactivating === null) return;
          deactivate.mutate(
            {
              specId: spec.id,
              testId: deactivating.id,
              rowVersion: spec.rowVersion,
              body: { changeReason },
            },
            {
              onSuccess: () => {
                setDeactivating(null);
                setEditing(null);
              },
            },
          );
        }}
      />
    </section>
  );
}
