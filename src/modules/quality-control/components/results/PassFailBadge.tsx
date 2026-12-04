import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

export function PassFailBadge({ isPass }: { readonly isPass: boolean | null }) {
  const { t } = useTranslation();
  if (isPass === true) return <Badge variant="success">{t('qc.results.pass')}</Badge>;
  if (isPass === false) return <Badge variant="destructive">{t('qc.results.fail')}</Badge>;
  return <Badge variant="secondary">{t('qc.results.undetermined')}</Badge>;
}
