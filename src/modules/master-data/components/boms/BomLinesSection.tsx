import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import { useDeactivateBomLine, type BomDetailView, type BomLineView } from '../../api';
import { isMasked } from '../../masked';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { ReasonDialog } from '../ReasonDialog';
import { BomLineFormDialog } from './BomLineFormDialog';
import { useBomLineGridColumns } from './bomLineGridColumns';

export function BomLinesSection({ bom }: { readonly bom: BomDetailView }) {
  const { t } = useTranslation();
  const canAdd = useCan(MASTER_DATA_PERMISSIONS.bomManage);
  const rows = bom.lines;
  const columns = useBomLineGridColumns(t);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<BomLineView | null>(null);
  const [deactivating, setDeactivating] = useState<BomLineView | null>(null);
  const deactivate = useDeactivateBomLine();
  const hasMasked = rows.some((line) => isMasked(line));
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('masterData.bom.lines')}</h3>
        <Can permission={MASTER_DATA_PERMISSIONS.bomManage}>
          <div className="flex flex-wrap gap-2">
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
            {editing !== null && editing.isActive && (
              <Button
                variant="outline"
                size="sm"
                disabled={bom.isLocked}
                onClick={() => {
                  setDeactivating(editing);
                }}
              >
                {t('masterData.bomLine.deactivate')}
              </Button>
            )}
          </div>
        </Can>
      </div>
      {hasMasked && <Alert variant="warning">{t('masterData.bom.maskedNotice')}</Alert>}
      {rows.length === 0 ? (
        <EmptyState
          compact
          icon="grid"
          text={t('masterData.bom.lines.empty')}
          {...(canAdd && !bom.isLocked
            ? {
                cta: t('masterData.bomLine.create'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {})}
        />
      ) : (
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
      )}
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
      <ReasonDialog
        open={deactivating !== null}
        onOpenChange={(open) => {
          if (!open) setDeactivating(null);
        }}
        title={t('masterData.bomLine.deactivate')}
        pending={deactivate.isPending}
        error={deactivate.error}
        onConfirm={(changeReason) => {
          if (deactivating === null) return;
          deactivate.mutate(
            {
              bomId: bom.id,
              lineId: deactivating.id,
              rowVersion: bom.rowVersion,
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
