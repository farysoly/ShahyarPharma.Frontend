import { problemMessage } from '@shahyar/api';
import { FormField } from '@shahyar/form-fields';
import { Alert, Button, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useChangePassword } from '../../api';

export function ChangePasswordForm({ onSuccess }: { readonly onSuccess?: () => void }) {
  const { t } = useTranslation();
  const change = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="grid max-w-md gap-3"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (newPassword !== confirm) {
          setMismatch(true);
          return;
        }
        setMismatch(false);
        change.mutate(
          { currentPassword, newPassword },
          {
            onSuccess: () => {
              setCurrentPassword('');
              setNewPassword('');
              setConfirm('');
              setSaved(true);
              onSuccess?.();
            },
          },
        );
      }}
    >
      {change.isError && <Alert variant="destructive">{problemMessage(change.error)}</Alert>}
      {saved && <Alert>{t('identity.profile.saved')}</Alert>}
      {mismatch && <Alert variant="destructive">{t('identity.profile.passwordMismatch')}</Alert>}
      <FormField id="id-current-password" label={t('identity.profile.currentPassword')} required>
        <Input
          id="id-current-password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
          }}
        />
      </FormField>
      <FormField
        id="id-new-password"
        label={t('identity.profile.newPassword')}
        hint={t('identity.profile.passwordHint')}
        required
      >
        <Input
          id="id-new-password"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
          }}
        />
      </FormField>
      <FormField id="id-confirm-password" label={t('identity.profile.confirmPassword')} required>
        <Input
          id="id-confirm-password"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
          }}
        />
      </FormField>
      <div>
        <Button type="submit" disabled={change.isPending}>
          {t('app.save')}
        </Button>
      </div>
    </form>
  );
}
