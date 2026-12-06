import { formatInteger } from '@shahyar/lib';
import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('masterData.spec.tests')}</h3>
        <Can permission={MASTER_DATA_PERMISSIONS.specManage}>
          <div className="flex flex-wrap gap-2">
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
            {editing !== null && editing.isActive && (
              <Button
                variant="outline"
                size="sm"
                disabled={spec.isLocked}
                onClick={() => {
                  setDeactivating(editing);
                }}
              >
                {t('masterData.specTest.deactivate')}
              </Button>
            )}
          </div>
        </Can>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          compact
          icon="beaker"
          text={t('masterData.spec.tests.empty')}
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
      )}
      <SpecTestFormDialog open={creating} onOpenChange={setCreating} spec={spec} test={null} />
      {editing !== null && (
        <SpecTestFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          spec={spec}
          test={editing}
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
