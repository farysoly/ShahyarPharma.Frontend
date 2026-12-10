import { Alert } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { LotLabelPrintButton } from '../../../inventory';
import type { GoodsReceiptPostResult } from '../../api';

export function PostedLotsAlert({ result }: { readonly result: GoodsReceiptPostResult }) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-2">
      {result.lots.length > 0 && (
        <Alert>
          <p className="font-semibold">{t('receiving.grn.postedLots')}</p>
          <ul className="grid gap-2">
            {result.lots.map((lot) => (
              <li key={lot.lotId} className="flex flex-wrap items-center gap-2">
                <span dir="ltr" className="font-mono">
                  {lot.lotNumber}
                </span>
                <Link
                  to="/inventory/lots/$lotId"
                  params={{ lotId: toIdValue(lot.lotId) }}
                  className="text-sm underline"
                >
                  {t('receiving.grn.goToLot')}
                </Link>
                <LotLabelPrintButton lotId={lot.lotId} />
              </li>
            ))}
          </ul>
        </Alert>
      )}
      {result.warnings.map((code) => (
        <Alert key={code} variant="warning">
          {t(`receiving.warning.${code}`, { defaultValue: code })}
        </Alert>
      ))}
    </div>
  );
}
