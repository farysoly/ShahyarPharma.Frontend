import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Badge } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { entityLabel } from '../../../../shared/labels';
import type { AllocateDeliveryNoteResult } from '../../api';
import { MissingExpiryBadge } from './MissingExpiryBadge';

export function FefoProposalPanel({ proposal }: { readonly proposal: AllocateDeliveryNoteResult }) {
  const { t } = useTranslation();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      <h3 className="font-semibold">{t('fg.delivery.propose')}</h3>
      {proposal.lines.map((line) => (
        <div key={line.exitRequestLineId} className="grid gap-2 rounded-md border border-border p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span>{entityLabel(line.productName, line.productCode)}</span>
            <span>
              {t('fg.delivery.requiredQty')}: {formatDecimal(line.requiredQty)}
            </span>
            <Badge variant="warning">
              {t('fg.delivery.shortage')}: {formatDecimal(line.shortageQty)}
            </Badge>
            {line.minShelfLifeMissing && (
              <span className="flex flex-wrap items-center gap-2">
                <Badge variant="warning">{t('fg.delivery.minShelfLifeMissing')}</Badge>
                {line.productCode !== null &&
                line.productCode !== undefined &&
                line.productCode.trim() !== '' ? (
                  <Link
                    to="/master-data/products"
                    search={{ search: line.productCode }}
                    className="text-sm underline"
                  >
                    {t('fg.delivery.setMinShelfLife')}
                  </Link>
                ) : null}
              </span>
            )}
          </div>
          <ul className="grid gap-1">
            {line.proposed.map((item) => {
              const candidate = line.candidates.find((c) => c.fgLotId === item.fgLotId);
              return (
                <li
                  key={`${toIdValue(item.fgLotId)}-${toIdValue(item.fefoOrder)}`}
                  className="flex flex-wrap gap-2"
                >
                  <span dir="ltr" className="font-mono">
                    {candidate?.fgLotNumber}
                  </span>
                  <span>{formatDecimal(item.qty)}</span>
                  <span dir="ltr" className="font-mono">
                    {formatInteger(item.fefoOrder)}
                  </span>
                  {candidate !== undefined && candidate.expiryDate === null ? (
                    <MissingExpiryBadge />
                  ) : null}
                </li>
              );
            })}
          </ul>
          <ul className="grid gap-1">
            {line.candidates.map((item) => (
              <li
                key={`c-${toIdValue(item.fgLotId)}`}
                className={`flex flex-wrap gap-2 ${item.meetsMinShelfLife ? '' : 'text-red-700'}`}
              >
                <span dir="ltr" className="font-mono">
                  {item.fgLotNumber}
                </span>
                {item.expiryDate === null ? (
                  <MissingExpiryBadge />
                ) : (
                  <span>{formatJalaliDate(item.expiryDate)}</span>
                )}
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
