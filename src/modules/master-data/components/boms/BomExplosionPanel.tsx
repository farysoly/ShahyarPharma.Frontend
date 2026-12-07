import { formatInteger } from '@shahyar/lib';
import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { DecimalField } from '@shahyar/form-fields';
import { Alert, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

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
  const enabled = submitted !== '';
  const explosion = useBomExplosion(bom.id, { batchSize: submitted }, enabled);
  const columns = useExplosionGridColumns(t);
  const rows = useMemo(
    () => (explosion.data === undefined ? [] : flattenExplosion(explosion.data.root)),
    [explosion.data],
  );
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <h3 className="font-semibold">{t('masterData.bom.explosion')}</h3>
      <div className="flex flex-wrap items-end gap-2">
        <DecimalField
          id="md-explode-batch"
          label={t('masterData.explosion.batchSize')}
          kind="quantity"
          value={batchSize}
          onChange={setBatchSize}
        />
        <Button
          type="button"
          disabled={batchSize.trim() === '' || explosion.isFetching}
          onClick={() => {
            setSubmitted(batchSize.trim());
          }}
        >
          {t('masterData.explosion.run')}
        </Button>
      </div>
      {!enabled && <p className="text-sm text-muted-foreground">{t('masterData.explosion.empty')}</p>}
      {explosion.isError && <Alert variant="destructive">{problemMessage(explosion.error)}</Alert>}
      {enabled && (
        <DataGrid<BomExplosionNodeView>
          columns={columns}
          rows={rows}
          total={rows.length}
          query={staticGrid(rows.length)}
          onQueryChange={() => undefined}
          rowId={(r) =>
            `${formatInteger(r.level)}:${formatInteger(r.itemId)}:${typeof r.bomLineId === 'number' ? formatInteger(r.bomLineId) : 'root'}:${r.lineQuantity ?? ''}`
          }
          loading={explosion.isFetching}
        />
      )}
      {explosion.data !== undefined && explosion.data.totals.length > 0 && (
        <ul className="grid gap-1 text-sm">
          {explosion.data.totals.map((total) => (
            <li
              key={`${formatInteger(total.itemId)}:${formatInteger(total.unitId)}`}
              className="flex flex-wrap gap-2"
            >
              <span>
                {total.itemCode === null || total.itemCode === ''
                  ? total.itemName
                  : `${total.itemCode} — ${total.itemName}`}
              </span>
              <MaskedQuantity quantity={total.quantity} unitCode={total.unitCode} masked={isMasked(total)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
