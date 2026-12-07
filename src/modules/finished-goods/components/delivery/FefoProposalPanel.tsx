import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { AllocateDeliveryNoteResult } from '../../api';

export function FefoProposalPanel({ proposal }: { readonly proposal: AllocateDeliveryNoteResult }) {
  const { t } = useTranslation();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <h3 className="font-semibold">{t('fg.delivery.propose')}</h3>
      {proposal.lines.map((line) => (
        <div key={line.exitRequestLineId} className="grid gap-2 rounded-md border border-border p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span dir="ltr" className="font-mono">
              {formatInteger(line.productId)}
            </span>
            <span>
              {t('fg.delivery.requiredQty')}: {formatDecimal(line.requiredQty)}
            </span>
            <Badge variant="warning">
              {t('fg.delivery.shortage')}: {formatDecimal(line.shortageQty)}
            </Badge>
            {line.minShelfLifeMissing && (
              <Badge variant="warning">{t('fg.delivery.minShelfLifeMissing')}</Badge>
            )}
          </div>
          <ul className="grid gap-1">
            {line.proposed.map((item) => (
              <li
                key={`${formatInteger(item.fgLotId)}-${formatInteger(item.fefoOrder)}`}
                className="flex flex-wrap gap-2"
              >
                <span dir="ltr" className="font-mono">
                  {formatInteger(item.fgLotId)}
                </span>
                <span>{formatDecimal(item.qty)}</span>
                <span dir="ltr" className="font-mono">
                  {formatInteger(item.fefoOrder)}
                </span>
              </li>
            ))}
          </ul>
          <ul className="grid gap-1">
            {line.candidates.map((item) => (
              <li
                key={`c-${formatInteger(item.fgLotId)}`}
                className={`flex flex-wrap gap-2 ${item.meetsMinShelfLife ? '' : 'text-red-700'}`}
              >
                <span dir="ltr" className="font-mono">
                  {item.fgLotNumber}
                </span>
                <span>{formatJalaliDate(item.expiryDate)}</span>
                <span>
                  {t('fg.delivery.availableQty')}: {formatDecimal(item.availableQty)}
                </span>
                {item.remainingShelfLifeDays !== null && (
                  <span>
                    {t('fg.delivery.remainingShelfLife')}: {formatInteger(item.remainingShelfLifeDays)}
                  </span>
                )}
                {!item.meetsMinShelfLife && <span>{t('fg.delivery.shelfLifeTooShort')}</span>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
