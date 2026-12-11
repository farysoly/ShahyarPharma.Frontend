import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Alert, Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useEntityLabels } from '../../../../shared/pickers';
import { qtyCompare } from '../../../../shared/qty';
import type { FefoProposalView } from '../../api';
import { fefoShortageMessageKey } from './fefoShortageMessageKey';

export function FefoProposalPanel({ proposal }: { readonly proposal: FefoProposalView }) {
  const { t } = useTranslation();
  const { itemLabel } = useEntityLabels({ itemIds: proposal.lines.map((line) => line.itemId) });
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      <h3 className="font-semibold">{t('inventory.allocation.propose')}</h3>
      {proposal.lines.length === 0 ? (
        <p>{t('inventory.allocation.noLines')}</p>
      ) : (
        proposal.lines.map((line) => {
          const hasShortage = qtyCompare(line.shortageQty, '0') === 1;
          const item = itemLabel(line.itemId);
          return (
            <div
              key={line.materialRequestLineId}
              className="grid gap-2 rounded-md border border-border p-3 text-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span>{item}</span>
                <span>
                  {t('inventory.allocation.requiredQty')}: {formatDecimal(line.requiredQty)}
                </span>
                <span>
                  {t('inventory.allocation.targetQty')}: {formatDecimal(line.targetQty)}
                </span>
                {hasShortage ? (
                  <Badge variant="warning">
                    {t('inventory.allocation.shortageLabel')}: {formatDecimal(line.shortageQty)}
                  </Badge>
                ) : null}
              </div>
              {hasShortage ? (
                <Alert variant="warning">
                  {t(fefoShortageMessageKey(line.shortageReasonCode), {
                    item,
                    qty: formatDecimal(line.shortageQty),
                  })}
                </Alert>
              ) : (
                <p>{t('inventory.allocation.shortage.covered', { item })}</p>
              )}
              <ul className="grid gap-1">
                {line.proposals.map((proposalItem) => (
                  <li
                    key={`${toIdValue(proposalItem.lotId)}-${toIdValue(proposalItem.containerId ?? 0)}-${toIdValue(proposalItem.fefoOrder)}`}
                    className="flex flex-wrap gap-2"
                  >
                    <span dir="ltr" className="font-mono">
                      {proposalItem.lotNumber}
                    </span>
                    <span>{formatDecimal(proposalItem.qty)}</span>
                    <span>{formatJalaliDate(proposalItem.expiryDate)}</span>
                    <span dir="ltr" className="font-mono">
                      {formatInteger(proposalItem.fefoOrder)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </section>
  );
}
