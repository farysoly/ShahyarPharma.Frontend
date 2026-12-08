import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { formatDecimal } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import { usePickerUnits } from '../../../../shared/pickers';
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
  const rows = useMemo(() => [...bom.lines].sort((a, b) => a.lineNo - b.lineNo), [bom.lines]);
  const columns = useBomLineGridColumns(t);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<BomLineView | null>(null);
  const [deactivating, setDeactivating] = useState<BomLineView | null>(null);
  const deactivate = useDeactivateBomLine();
  const hasMasked = rows.some((line) => isMasked(line));
  const units = usePickerUnits();
  const unit = useMemo(() => units.data?.items.find((u) => u.id === bom.unitId), [bom.unitId, units.data]);
  const unitLabel = unit === undefined ? (bom.unitCode ?? '') : `${unit.nameFa} (${unit.code})`;
  const qty = bom.baseQuantity === null ? null : formatDecimal(bom.baseQuantity);
  const hint =
    qty === null || unitLabel === ''
      ? t('masterData.bom.lines.hintNoQty')
      : t('masterData.bom.lines.hint', { quantity: qty, unit: unitLabel });
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="grid gap-1">
          <h3 className="text-xs font-semibold text-muted-foreground">{t('masterData.bom.lines')}</h3>
          <p className="max-w-xl text-xs text-muted-foreground">{hint}</p>
        </div>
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
      {bom.isLocked && <Alert variant="warning">{t('masterData.bom.lockedNotice')}</Alert>}
      {hasMasked && <Alert variant="warning">{t('masterData.bom.maskedNotice')}</Alert>}
      <div className="overflow-hidden rounded-xl border bg-card">
        {rows.length === 0 ? (
          <EmptyState
            icon="grid"
            title={t('masterData.bom.lines.empty.title')}
            text={t('masterData.bom.lines.empty.text')}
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
      </div>
      {rows.length > 0 && (
        <p className="text-xs text-muted-foreground">{t('masterData.bom.lines.clickToEdit')}</p>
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
          {...(editing.isActive && !bom.isLocked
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
              },
            },
          );
        }}
      />
    </section>
  );
}
