import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { FilledIcon } from './FilledIcon';

export function GridEditButton({ onClick }: { readonly onClick: () => void }) {
  const { t } = useTranslation();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="gap-1"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      <FilledIcon name="pencil" size={16} />
      {t('app.edit')}
    </Button>
  );
}
