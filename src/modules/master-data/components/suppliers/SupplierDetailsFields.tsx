import { ProvenanceHint } from '@shahyar/compliance';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { SupplierView } from '../../api';
import { SUPPLIER_ENTITY } from '../../permissions';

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
        <ProvenanceHint entityType={SUPPLIER_ENTITY} field={field} />
      </dd>
    </div>
  );
}

export function SupplierDetailsFields({ supplier }: { readonly supplier: SupplierView }) {
  const { t } = useTranslation();
  const dash = '—';
  return (
    <dl className="grid gap-2 text-sm">
      <Row label={t('masterData.supplier.contactName')} field="contactName">
        {supplier.contactName ?? dash}
      </Row>
      <Row label={t('masterData.supplier.phone')} field="phone">
        <span dir="ltr" className="font-mono">
          {supplier.phone ?? dash}
        </span>
      </Row>
      <Row label={t('masterData.supplier.email')} field="email">
        <span dir="ltr" className="font-mono">
          {supplier.email ?? dash}
        </span>
      </Row>
    </dl>
  );
}
