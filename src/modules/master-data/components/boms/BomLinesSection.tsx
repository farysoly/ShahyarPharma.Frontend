import { DataGrid } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { BomDetailView, BomLineView } from '../../api';
import { isMasked } from '../../masked';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { BomLineFormDialog } from './BomLineFormDialog';
import { useBomLineGridColumns } from './bomLineGridColumns';

export function BomLinesSection({ bom }: { readonly bom: BomDetailView }) {
  const { t } = useTranslation();
  const rows = bom.lines;
  const columns = useBomLineGridColumns(t);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<BomLineView | null>(null);
  const hasMasked = rows.some((line) => isMasked(line));
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('masterData.bom.lines')}</h3>
        <Can permission={MASTER_DATA_PERMISSIONS.bomManage}>
          <Button
            variant="outline"
            size="sm"
            disabled={bom.isLocked}
            onClick={() => {
              setCreating(true);
            }}
          >
            {t('masterData.bomLine.create')}
          </Button>
        </Can>
      </div>
      {hasMasked && <Alert variant="warning">{t('masterData.bom.maskedNotice')}</Alert>}
      <DataGrid<BomLineView>
        columns={columns}
        rows={rows}
        total={rows.length}
        query={staticGrid(rows.length)}
        onQueryChange={() => undefined}
        rowId={(r) => String(r.id)}
        loading={false}
        onRowClicked={(r) => {
          setEditing(r);
        }}
      />
      <BomLineFormDialog open={creating} onOpenChange={setCreating} bom={bom} line={null} />
      {editing !== null && (
        <BomLineFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          bom={bom}
          line={editing}
        />
      )}
    </section>
  );
}
