import { toPersianDigits } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type { SupplierView } from '../../api';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';

export function SupplierDetailsFields({ supplier }: { readonly supplier: SupplierView }) {
  const { t } = useTranslation();
  const contactEmpty = supplier.contactName === null || supplier.contactName === '';
  const phone = supplier.phone;
  const phoneEmpty = phone === null || phone === '';
  const emailEmpty = supplier.email === null || supplier.email === '';
  return (
    <DetailSection title={t('masterData.supplier.section.identity')}>
      <DetailProperty label={t('masterData.supplier.contactName')} empty={contactEmpty}>
        {contactEmpty ? <EmptyValue /> : supplier.contactName}
      </DetailProperty>
      <DetailProperty label={t('masterData.supplier.phone')} empty={phoneEmpty}>
        {phoneEmpty ? (
          <EmptyValue />
        ) : (
          <span dir="ltr" className="font-mono">
            {toPersianDigits(phone)}
          </span>
        )}
      </DetailProperty>
      <DetailProperty label={t('masterData.supplier.email')} empty={emailEmpty}>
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
