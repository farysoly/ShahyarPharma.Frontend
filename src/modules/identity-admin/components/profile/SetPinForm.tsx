import { problemMessage } from '@shahyar/api';
import { FormField } from '@shahyar/form-fields';
import { Alert, Button, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSetPin } from '../../api';

const PIN_PATTERN = /^\d{6,12}$/;

export function SetPinForm({ pinSet }: { readonly pinSet: boolean }) {
  const { t } = useTranslation();
  const setPin = useSetPin();
  const [currentPassword, setCurrentPassword] = useState('');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="grid max-w-md gap-3"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!PIN_PATTERN.test(newPin)) {
          setLocalError(t('identity.profile.pinDigits'));
          return;
        }
        if (newPin !== confirm) {
          setLocalError(t('identity.profile.pinMismatch'));
          return;
        }
        setLocalError(null);
        setPin.mutate(
          {
            currentPassword,
            currentPin: pinSet ? currentPin : null,
            newPin,
          },
          {
            onSuccess: () => {
              setCurrentPassword('');
              setCurrentPin('');
              setNewPin('');
              setConfirm('');
              setSaved(true);
            },
          },
        );
      }}
    >
      <p className="text-sm text-muted-foreground">{t('identity.profile.pinHelp')}</p>
      {setPin.isError && <Alert variant="destructive">{problemMessage(setPin.error)}</Alert>}
      {saved && <Alert>{t('identity.profile.saved')}</Alert>}
      {localError !== null && <Alert variant="destructive">{localError}</Alert>}
      <FormField id="id-pin-password" label={t('identity.profile.currentPassword')} required>
        <Input
          id="id-pin-password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
          }}
        />
      </FormField>
      {pinSet && (
        <FormField id="id-current-pin" label={t('identity.profile.currentPin')} required>
          <Input
            id="id-current-pin"
            dir="ltr"
            inputMode="numeric"
            autoComplete="off"
            value={currentPin}
            onChange={(e) => {
              setCurrentPin(e.target.value);
            }}
          />
        </FormField>
      )}
      <FormField id="id-new-pin" label={t('identity.profile.newPin')} required>
        <Input
          id="id-new-pin"
          dir="ltr"
          inputMode="numeric"
          autoComplete="off"
          value={newPin}
          onChange={(e) => {
            setNewPin(e.target.value);
          }}
        />
      </FormField>
      <FormField id="id-confirm-pin" label={t('identity.profile.confirmPin')} required>
        <Input
          id="id-confirm-pin"
          dir="ltr"
          inputMode="numeric"
          autoComplete="off"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
          }}
        />
      </FormField>
      <div>
        <Button type="submit" disabled={setPin.isPending}>
          {t('app.save')}
        </Button>
      </div>
    </form>
  );
}
