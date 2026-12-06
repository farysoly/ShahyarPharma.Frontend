import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

export function NoResults({ onClear }: { readonly onClear: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <p className="text-sm font-medium">{t('list.noResults.title')}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{t('list.noResults.text')}</p>
      <Button variant="outline" onClick={onClear}>
        {t('list.noResults.clear')}
      </Button>
    </div>
  );
}
