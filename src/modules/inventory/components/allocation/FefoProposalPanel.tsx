import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useEntityLabels } from '../../../../shared/pickers';
import type { FefoProposalView } from '../../api';

export function FefoProposalPanel({ proposal }: { readonly proposal: FefoProposalView }) {
  const { t } = useTranslation();
  const { itemLabel } = useEntityLabels({ itemIds: proposal.lines.map((line) => line.itemId) });
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      <h3 className="font-semibold">{t('inventory.allocation.propose')}</h3>
      {proposal.lines.map((line) => (
        <div
          key={line.materialRequestLineId}
          className="grid gap-2 rounded-md border border-border p-3 text-sm"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span>{itemLabel(line.itemId)}</span>
            <span>
              {t('inventory.allocation.requiredQty')}: {formatDecimal(line.requiredQty)}
            </span>
            <span>
              {t('inventory.allocation.targetQty')}: {formatDecimal(line.targetQty)}
            </span>
            <Badge variant="warning">
              {t('inventory.allocation.shortage')}: {formatDecimal(line.shortageQty)}
            </Badge>
          </div>
          <ul className="grid gap-1">
            {line.proposals.map((item) => (
              <li
                key={`${toIdValue(item.lotId)}-${toIdValue(item.containerId ?? 0)}-${toIdValue(item.fefoOrder)}`}
                className="flex flex-wrap gap-2"
              >
                <span dir="ltr" className="font-mono">
                  {item.lotNumber}
                </span>
                <span>{formatDecimal(item.qty)}</span>
                <span>{formatJalaliDate(item.expiryDate)}</span>
                <span dir="ltr" className="font-mono">
                  {formatInteger(item.fefoOrder)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
