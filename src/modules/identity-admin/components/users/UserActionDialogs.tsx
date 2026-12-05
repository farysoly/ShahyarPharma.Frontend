import { Can } from '@shahyar/gmp';
import { Button, Input } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { RoleView, UserView } from '../../api';
import { IDENTITY_PERMISSIONS } from '../../permissions';
import { CheckboxField } from '../CheckboxField';
import { ReasonDialog } from '../ReasonDialog';

export type UserSheetAction = 'activate' | 'deactivate' | 'roles' | 'password' | 'pin';

export function UserSheetActions({
  data,
  onAction,
}: {
  readonly data: UserView;
  readonly onAction: (action: UserSheetAction) => void;
}) {
  const { t } = useTranslation();
  return (
    <Can permission={IDENTITY_PERMISSIONS.usersManage}>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onAction('roles');
          }}
        >
          {t('identity.users.editRoles')}
        </Button>
        {data.isActive ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onAction('deactivate');
            }}
          >
            {t('identity.users.deactivate')}
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onAction('activate');
            }}
          >
            {t('identity.users.activate')}
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onAction('password');
          }}
        >
          {t('identity.users.resetPassword')}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onAction('pin');
          }}
        >
          {t('identity.users.resetPin')}
        </Button>
      </div>
    </Can>
  );
}

export function UserActionDialogs({
  action,
  roles,
  roleIds,
  setRoleIds,
  temporaryPassword,
  setTemporaryPassword,
  temporaryPin,
  setTemporaryPin,
  pending,
  error,
  onClose,
  onActivate,
  onDeactivate,
  onSetRoles,
  onResetPassword,
  onResetPin,
}: {
  readonly action: UserSheetAction | null;
  readonly roles: readonly RoleView[];
  readonly roleIds: readonly number[];
  readonly setRoleIds: (ids: number[]) => void;
  readonly temporaryPassword: string;
  readonly setTemporaryPassword: (v: string) => void;
  readonly temporaryPin: string;
  readonly setTemporaryPin: (v: string) => void;
  readonly pending: boolean;
  readonly error: unknown;
  readonly onClose: () => void;
  readonly onActivate: (changeReason: string) => void;
  readonly onDeactivate: (changeReason: string) => void;
  readonly onSetRoles: (changeReason: string) => void;
  readonly onResetPassword: (changeReason: string) => void;
  readonly onResetPin: (changeReason: string) => void;
}) {
  const { t } = useTranslation();
  if (action === null) return null;
  const titles: Record<UserSheetAction, string> = {
    activate: t('identity.users.activate'),
    deactivate: t('identity.users.deactivate'),
    roles: t('identity.users.editRoles'),
    password: t('identity.users.resetPassword'),
    pin: t('identity.users.resetPin'),
  };
  return (
    <ReasonDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={titles[action]}
      pending={pending}
      error={error}
      extra={
        action === 'roles' ? (
          <fieldset className="grid gap-1">
            <legend className="text-sm font-medium">{t('identity.users.roles')}</legend>
            {roles.map((role) => (
              <CheckboxField
                key={role.id}
                id={`id-edit-role-${String(role.id)}`}
                label={role.name}
                checked={roleIds.includes(role.id)}
                onChange={(on) => {
                  setRoleIds(on ? [...roleIds, role.id] : roleIds.filter((x) => x !== role.id));
                }}
              />
            ))}
          </fieldset>
        ) : action === 'password' ? (
          <div className="grid gap-1.5">
            <label className="text-sm" htmlFor="id-reset-password">
              {t('identity.users.temporaryPassword')}
            </label>
            <p className="text-xs text-muted-foreground">{t('identity.users.temporaryPasswordHint')}</p>
            <Input
              id="id-reset-password"
              type="password"
              dir="ltr"
              autoComplete="new-password"
              value={temporaryPassword}
              onChange={(e) => {
                setTemporaryPassword(e.target.value);
              }}
            />
          </div>
        ) : action === 'pin' ? (
          <div className="grid gap-1.5">
            <label className="text-sm" htmlFor="id-reset-pin">
              {t('identity.users.temporaryPin')}
            </label>
            <p className="text-xs text-muted-foreground">{t('identity.users.temporaryPinHint')}</p>
            <Input
              id="id-reset-pin"
              dir="ltr"
              inputMode="numeric"
              autoComplete="off"
              value={temporaryPin}
              onChange={(e) => {
                setTemporaryPin(e.target.value);
              }}
            />
          </div>
        ) : undefined
      }
      onConfirm={(changeReason) => {
        if (action === 'activate') onActivate(changeReason);
        else if (action === 'deactivate') onDeactivate(changeReason);
        else if (action === 'roles') onSetRoles(changeReason);
        else if (action === 'password') onResetPassword(changeReason);
        else onResetPin(changeReason);
      }}
    />
  );
}
