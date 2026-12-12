import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { DecimalField } from '@shahyar/form-fields';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { entityLabel } from '../../../../shared/labels';
import { useGridLoading } from '../../../../shared/list';
import { useBomExplosion, type BomDetailView, type BomExplosionNodeView } from '../../api';
import { isMasked } from '../../masked';
import { staticGrid } from '../../staticGrid';
import { MaskedQuantity } from '../MaskedQuantity';
import { useExplosionGridColumns } from './explosionGridColumns';

function flattenExplosion(node: BomExplosionNodeView): BomExplosionNodeView[] {
  return [node, ...node.children.flatMap((child) => flattenExplosion(child))];
}

export function BomExplosionPanel({ bom }: { readonly bom: BomDetailView }) {
  const { t } = useTranslation();
  const [batchSize, setBatchSize] = useState('');
  const [submitted, setSubmitted] = useState('');
  const hasLines = bom.lines.length > 0;
  const enabled = hasLines && submitted !== '';
  const explosion = useBomExplosion(bom.id, { batchSize: submitted }, enabled);
  const columns = useExplosionGridColumns(t);
  const gridLoading = useGridLoading(explosion);
  const rows = useMemo(
    () => (explosion.data === undefined ? [] : flattenExplosion(explosion.data.root)),
    [explosion.data],
  );
  return (
    <section className="grid gap-3 rounded-xl border bg-card p-4">
      <div className="grid gap-1">
        <h3 className="text-xs font-semibold text-muted-foreground">{t('masterData.bom.explosion')}</h3>
        <p className="text-xs text-muted-foreground">
          {hasLines ? t('masterData.bom.explosion.hint') : t('masterData.bom.explosion.needLines')}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <DecimalField
          id="md-explode-batch"
          label={t('masterData.explosion.batchSize')}
          kind="quantity"
          value={batchSize}
          onChange={setBatchSize}
          disabled={!hasLines}
        />
        <Button
          type="button"
          disabled={!hasLines || batchSize.trim() === '' || explosion.isFetching}
          onClick={() => {
            setSubmitted(batchSize.trim());
          }}
        >
          {t('masterData.explosion.run')}
        </Button>
      </div>
      {explosion.isError && <Alert variant="destructive">{problemMessage(explosion.error)}</Alert>}
      {enabled && (
        <div className="overflow-hidden rounded-lg border">
          <DataGrid<BomExplosionNodeView>
            columns={columns}
            rows={rows}
            total={rows.length}
            query={staticGrid(rows.length)}
            onQueryChange={() => undefined}
            rowId={(r) =>
              `${toIdValue(r.level)}:${toIdValue(r.itemId)}:${typeof r.bomLineId === 'number' ? toIdValue(r.bomLineId) : 'root'}:${r.lineQuantity ?? ''}`
            }
            loading={gridLoading}
          />
        </div>
      )}
      {explosion.data !== undefined && explosion.data.totals.length > 0 && (
        <div className="grid gap-2">
          <h4 className="text-xs font-semibold text-muted-foreground">{t('masterData.explosion.totals')}</h4>
          <ul className="grid gap-2 sm:grid-cols-2">
            {explosion.data.totals.map((total) => (
              <li
                key={`${toIdValue(total.itemId)}:${toIdValue(total.unitId)}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/20 px-4 py-3 text-sm"
              >
                <span>{entityLabel(total.itemName, total.itemCode)}</span>
                <MaskedQuantity
                  quantity={total.quantity}
                  unitCode={total.unitCode}
                  masked={isMasked(total)}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
