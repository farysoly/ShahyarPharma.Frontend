import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Card, CardContent, CardHeader, CardTitle, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useMeSession } from '../api';
import { ChangePasswordForm } from '../components/profile/ChangePasswordForm';
import { SetPinForm } from '../components/profile/SetPinForm';

export function ProfilePage() {
  const { t } = useTranslation();
  const session = useMeSession();
  const user = session.data?.user;
  if (user === undefined) return <Spinner label={t('app.loading')} />;
  const rows: [string, string][] = [
    [t('me.displayName'), user.displayName],
    [t('me.userName'), user.userName],
    [t('me.lastLogin'), formatJalaliDateTime(user.lastLoginAtUtc)],
    [t('me.pin'), user.pinSet ? t('me.pinSet') : t('me.pinNotSet')],
    [t('me.pinExpires'), formatJalaliDateTime(user.pinExpiresAtUtc)],
  ];
  return (
    <div className="grid max-w-3xl gap-4">
      {user.mustChangePassword && <Alert variant="warning">{t('identity.changePassword.intro')}</Alert>}
      {!user.pinSet && <Alert variant="warning">{t('identity.profile.pinNotSetYet')}</Alert>}
      {user.pinMustChange && <Alert variant="warning">{t('identity.profile.pinMustChange')}</Alert>}
      {user.pinLockoutEndUtc !== null && (
        <Alert variant="destructive">{t('identity.profile.pinLocked')}</Alert>
      )}
      <Card>
        <CardHeader>
          <CardTitle>{t('identity.profile.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value === '' ? '—' : value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('identity.profile.changePassword')}</CardTitle>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('identity.profile.setPin')}</CardTitle>
        </CardHeader>
        <CardContent>
          <SetPinForm pinSet={user.pinSet} />
        </CardContent>
      </Card>
    </div>
  );
}
