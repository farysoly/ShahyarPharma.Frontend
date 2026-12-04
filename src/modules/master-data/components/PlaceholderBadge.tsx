import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

/** Warning badge for placeholder master data (spec MVP-1a §1 rule 6). Renders nothing when the record is not a placeholder. */
export function PlaceholderBadge({ isPlaceholder }: { readonly isPlaceholder: boolean }) {
  const { t } = useTranslation();
  if (!isPlaceholder) return null;
  return <Badge variant="warning">{t('masterData.placeholder')}</Badge>;
}
