import { problemMessage } from '@shahyar/api';
import { FormField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateUser, type RoleView } from '../../api';
import { CheckboxField } from '../CheckboxField';

export function UserFormDialog({
  open,
  onOpenChange,
  roles,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly roles: readonly RoleView[];
}) {
  const { t } = useTranslation();
  const create = useCreateUser();
  const [userName, setUserName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [roleIds, setRoleIds] = useState<number[]>([]);
  const reset = () => {
    setUserName('');
    setDisplayName('');
    setTemporaryPassword('');
    setRoleIds([]);
  };
  const toggleRole = (id: number, on: boolean) => {
    setRoleIds((prev) => (on ? [...prev, id] : prev.filter((x) => x !== id)));
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent title={t('identity.users.create')} closeLabel={t('app.close')}>
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate(
              {
                userName: userName.trim(),
                displayName: displayName.trim(),
                temporaryPassword,
                roleIds,
              },
              {
                onSuccess: () => {
                  reset();
                  onOpenChange(false);
                },
              },
            );
          }}
        >
          <FormField id="id-user-name" label={t('identity.users.userName')} required>
            <Input
              id="id-user-name"
              dir="ltr"
              className="font-mono"
              autoComplete="off"
              value={userName}
              onChange={(e) => {
                setUserName(e.target.value);
              }}
            />
          </FormField>
          <FormField id="id-display-name" label={t('identity.users.displayName')} required>
            <Input
              id="id-display-name"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
              }}
            />
          </FormField>
          <FormField
            id="id-temp-password"
            label={t('identity.users.temporaryPassword')}
            hint={t('identity.users.temporaryPasswordHint')}
            required
          >
            <Input
              id="id-temp-password"
              type="password"
              dir="ltr"
              autoComplete="new-password"
              value={temporaryPassword}
              onChange={(e) => {
                setTemporaryPassword(e.target.value);
              }}
            />
          </FormField>
          <fieldset className="grid gap-1">
            <legend className="text-sm font-medium">{t('identity.users.roles')}</legend>
            {roles.map((role) => (
              <CheckboxField
                key={role.id}
                id={`id-user-role-${String(role.id)}`}
                label={role.name}
                checked={roleIds.includes(role.id)}
                onChange={(on) => {
                  toggleRole(role.id, on);
                }}
              />
            ))}
          </fieldset>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {t('app.cancel')}
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
