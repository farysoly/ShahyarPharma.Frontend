import { useTranslation } from 'react-i18next';

import type { SupplierView } from '../../api';
import { SUPPLIER_ENTITY } from '../../permissions';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';

export function SupplierDetailsFields({ supplier }: { readonly supplier: SupplierView }) {
  const { t } = useTranslation();
  const contactEmpty = supplier.contactName === null || supplier.contactName === '';
  const phoneEmpty = supplier.phone === null || supplier.phone === '';
  const emailEmpty = supplier.email === null || supplier.email === '';
  return (
    <DetailSection title={t('masterData.supplier.section.identity')}>
      <DetailProperty
        label={t('masterData.supplier.contactName')}
        field="contactName"
        entityType={SUPPLIER_ENTITY}
        empty={contactEmpty}
      >
        {contactEmpty ? <EmptyValue /> : supplier.contactName}
      </DetailProperty>
      <DetailProperty
        label={t('masterData.supplier.phone')}
        field="phone"
        entityType={SUPPLIER_ENTITY}
        empty={phoneEmpty}
      >
        {phoneEmpty ? (
          <EmptyValue />
        ) : (
          <span dir="ltr" className="font-mono">
            {supplier.phone}
          </span>
        )}
      </DetailProperty>
      <DetailProperty
        label={t('masterData.supplier.email')}
        field="email"
        entityType={SUPPLIER_ENTITY}
        empty={emailEmpty}
      >
        {emailEmpty ? (
          <EmptyValue />
        ) : (
          <span dir="ltr" className="font-mono">
            {supplier.email}
          </span>
        )}
      </DetailProperty>
    </DetailSection>
  );
}
