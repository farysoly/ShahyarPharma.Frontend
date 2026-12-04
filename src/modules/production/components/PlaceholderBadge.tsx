import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

export function PlaceholderBadge({ isPlaceholder }: { readonly isPlaceholder: boolean }) {
  const { t } = useTranslation();
  if (!isPlaceholder) return null;
  return <Badge variant="warning">{t('production.placeholder')}</Badge>;
}
