import { ProvenanceHint } from '@shahyar/compliance';
import { formatDecimal, formatJalaliDate } from '@shahyar/lib';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { BomDetailView } from '../../api';
import { BOM_ENTITY } from '../../permissions';

function Row({
  label,
  field,
  children,
}: {
  readonly label: string;
  readonly field: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2">
        {children}
        <ProvenanceHint entityType={BOM_ENTITY} field={field} />
      </dd>
    </div>
  );
}

export function BomHeaderFields({ bom }: { readonly bom: BomDetailView }) {
  const { t } = useTranslation();
  const dash = '—';
  const qty = bom.baseQuantity === null ? dash : formatDecimal(bom.baseQuantity);
  return (
    <dl className="grid gap-2 text-sm">
      <Row label={t('masterData.bom.baseQuantity')} field="baseQuantity">
        <span>
          {qty}{' '}
          <span dir="ltr" className="font-mono">
            {bom.unitCode ?? ''}
          </span>
        </span>
      </Row>
      <Row label={t('masterData.bom.effectiveFrom')} field="effectiveFrom">
        {bom.effectiveFrom === null ? dash : formatJalaliDate(bom.effectiveFrom)}
      </Row>
      <Row label={t('masterData.dataSource')} field="dataSourceCode">
        <span dir="ltr" className="font-mono">
          {bom.dataSourceCode ?? dash}
        </span>
      </Row>
    </dl>
  );
}
