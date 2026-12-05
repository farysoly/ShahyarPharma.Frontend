import { formatInteger, formatJalaliDate } from '@shahyar/lib';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { MaterialRequestView } from '../../api';

function Row({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function RequestHeaderFields({ request }: { readonly request: MaterialRequestView }) {
  const { t } = useTranslation();
  return (
    <dl className="grid gap-2 text-sm">
      <Row label={t('inventory.requests.number')}>
        <span dir="ltr" className="font-mono">
          {request.number}
        </span>
      </Row>
      <Row label={t('inventory.requests.batch')}>
        <span dir="ltr" className="font-mono">
          {request.batchNumber ?? formatInteger(request.plannedBatchId)}
        </span>
      </Row>
      <Row label={t('inventory.requests.product')}>
        <span dir="ltr" className="font-mono">
          {formatInteger(request.productId)}
        </span>
      </Row>
      <Row label={t('inventory.requests.status')}>
        <span dir="ltr" className="font-mono">
          {request.statusCode}
        </span>
      </Row>
      {request.productionEndDate ? (
        <Row label={t('inventory.allocation.productionEnd')}>
          {formatJalaliDate(request.productionEndDate)}
        </Row>
      ) : null}
    </dl>
  );
}
