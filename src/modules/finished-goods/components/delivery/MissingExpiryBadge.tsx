import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

export function MissingExpiryBadge() {
  const { t } = useTranslation();
  return <Badge variant="warning">{t('fg.delivery.expiryMissing')}</Badge>;
}
