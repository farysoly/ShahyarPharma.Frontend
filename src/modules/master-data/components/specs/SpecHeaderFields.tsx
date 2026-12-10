import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type { SpecDetailView } from '../../api';
import { DetailProperty, DetailSection } from '../DetailProperties';

export function SpecHeaderFields({ spec }: { readonly spec: SpecDetailView }) {
  const { t } = useTranslation();
  const itemLabel =
    spec.itemCode === null || spec.itemCode === '' ? spec.itemName : `${spec.itemCode} — ${spec.itemName}`;
  return (
    <DetailSection title={t('masterData.spec.section.identity')}>
      <DetailProperty label={t('masterData.spec.item')}>{itemLabel}</DetailProperty>
      <DetailProperty label={t('masterData.version')}>{formatInteger(spec.version)}</DetailProperty>
    </DetailSection>
  );
}
