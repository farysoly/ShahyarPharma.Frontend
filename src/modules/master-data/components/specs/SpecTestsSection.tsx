import { formatInteger } from '@shahyar/lib';
import { DataGrid } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { SpecDetailView, SpecTestView } from '../../api';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { SpecTestFormDialog } from './SpecTestFormDialog';
import { useSpecTestGridColumns } from './specTestGridColumns';

export function SpecTestsSection({ spec }: { readonly spec: SpecDetailView }) {
  const { t } = useTranslation();
  const rows = spec.tests;
  const columns = useSpecTestGridColumns(t);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<SpecTestView | null>(null);
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('masterData.spec.tests')}</h3>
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
    </section>
  );
}
