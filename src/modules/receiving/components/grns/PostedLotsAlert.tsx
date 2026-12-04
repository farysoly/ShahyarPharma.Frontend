import { Alert } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { GoodsReceiptPostResult } from '../../api';

export function PostedLotsAlert({ result }: { readonly result: GoodsReceiptPostResult }) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-2">
      {result.lots.length > 0 && (
        <Alert>
          <p className="font-semibold">{t('receiving.grn.postedLots')}</p>
          <ul className="grid gap-1">
            {result.lots.map((lot) => (
              <li key={lot.lotId} dir="ltr" className="font-mono">
                {lot.lotNumber}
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
