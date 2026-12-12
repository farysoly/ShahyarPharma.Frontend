import { formatDecimal, formatInteger } from '@shahyar/lib';
import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useEntityLabels } from '../../../../shared/pickers';
import type { MaterialRequestView } from '../../api';
import { AssayAdjustedBadge } from './AssayAdjustedBadge';

export function AllocationReadOnlyList({ request }: { readonly request: MaterialRequestView }) {
  const { t } = useTranslation();
  const { itemLabel, itemLabelsPending } = useEntityLabels({
    itemIds: request.lines.map((line) => line.itemId),
  });
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {request.lines.map((line) => (
        <div key={line.id} className="grid gap-2 rounded-md border border-border p-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{itemLabelsPending ? '…' : itemLabel(line.itemId)}</span>
            <span>
              {t('inventory.allocation.requiredQty')}: {formatDecimal(line.requiredQty)}
            </span>
            <span>
              {t('inventory.allocation.targetQty')}:{' '}
              {formatDecimal(line.assayAdjustedQty ?? line.requiredQty)}
            </span>
            <span>
              {t('inventory.allocation.allocatedQty')}: {formatDecimal(line.allocatedQty)}
            </span>
            <AssayAdjustedBadge line={line} />
            {line.isAllocationComplete === true ? (
              <Badge variant="success">{t('inventory.allocation.lineComplete')}</Badge>
            ) : line.isAllocationComplete === false ? (
              <Badge variant="warning">{t('inventory.allocation.lineIncomplete')}</Badge>
            ) : null}
          </div>
          {line.allocations.map((alloc) => (
            <div key={alloc.id} className="flex flex-wrap items-center gap-2 text-sm">
              <span>
                {t('inventory.allocation.lot')}:{' '}
                <span dir="ltr" className="font-mono">
                  {alloc.lotNumber}
                </span>
              </span>
              <span>
                {t('inventory.allocation.qty')}: {formatDecimal(alloc.qty)}
              </span>
              {alloc.containerId === null ? null : (
                <span>
                  {t('inventory.allocation.container')} {formatInteger(alloc.containerId)}
                </span>
              )}
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
