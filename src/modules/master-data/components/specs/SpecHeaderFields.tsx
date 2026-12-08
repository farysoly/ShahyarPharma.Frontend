import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import type { SpecDetailView } from '../../api';
import { SPEC_ENTITY } from '../../permissions';
import { DetailProperty, DetailSection } from '../DetailProperties';

export function SpecHeaderFields({ spec }: { readonly spec: SpecDetailView }) {
  const { t } = useTranslation();
  const itemLabel =
    spec.itemCode === null || spec.itemCode === '' ? spec.itemName : `${spec.itemCode} — ${spec.itemName}`;
  return (
    <DetailSection title={t('masterData.spec.section.identity')}>
      <DetailProperty label={t('masterData.spec.item')} field="itemId" entityType={SPEC_ENTITY}>
        {itemLabel}
      </DetailProperty>
      <DetailProperty label={t('masterData.version')} field="version" entityType={SPEC_ENTITY}>
        {formatInteger(spec.version)}
      </DetailProperty>
    </DetailSection>
  );
}
