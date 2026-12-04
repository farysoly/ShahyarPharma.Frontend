import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, Spinner } from '@shahyar/ui';

// Router-wide fallback screens (not found / error / pending), wired as router defaults in App.tsx.

export function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 p-8">
      <p>{t('app.notFound')}</p>
      <Button asChild variant="outline" className="w-fit">
        <Link to="/">{t('app.backHome')}</Link>
      </Button>
    </div>
  );
}

export function RouteError({ reset }: { readonly reset: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="grid gap-4 p-8">
      <p>{t('app.error')}</p>
      <Button variant="outline" className="w-fit" onClick={reset}>
        {t('app.retry')}
      </Button>
    </div>
  );
}

export function Pending() {
  const { t } = useTranslation();
  return <Spinner className="p-8" label={t('app.loading')} />;
}
