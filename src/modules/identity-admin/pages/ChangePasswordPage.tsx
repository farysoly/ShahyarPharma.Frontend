import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ChangePasswordForm } from '../components/profile/ChangePasswordForm';

export function ChangePasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <div className="mx-auto grid max-w-md gap-4">
      <h1 className="text-xl font-bold">{t('identity.changePassword.title')}</h1>
      <p className="text-sm text-muted-foreground">{t('identity.changePassword.intro')}</p>
      <ChangePasswordForm
        onSuccess={() => {
          void navigate({ to: '/' });
        }}
      />
    </div>
  );
}
