import { problemMessage } from '@shahyar/api';
import { StatusBadge } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Badge, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useActivateUser,
  useDeactivateUser,
  useResetUserPassword,
  useResetUserPin,
  useSetUserRoles,
  useUser,
  type RoleView,
} from '../../api';
import { resolveUserRoleNames } from './resolveUserRoleNames';
import { UserActionDialogs, UserSheetActions, type UserSheetAction } from './UserActionDialogs';

export function UserDetailsSheet({
  id,
  onClose,
  roles,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
  readonly roles: readonly RoleView[];
}) {
  const { t } = useTranslation();
  const detail = useUser(id);
  const activate = useActivateUser();
  const deactivate = useDeactivateUser();
  const setRoles = useSetUserRoles();
  const resetPassword = useResetUserPassword();
  const resetPin = useResetUserPin();
  const [action, setAction] = useState<UserSheetAction | null>(null);
  const [roleIds, setRoleIds] = useState<number[]>([]);
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [temporaryPin, setTemporaryPin] = useState('');
  const data = detail.data;
  const roleNames = data === undefined ? [] : resolveUserRoleNames(data.roleIds, roles);
  const pending =
    activate.isPending ||
    deactivate.isPending ||
    setRoles.isPending ||
    resetPassword.isPending ||
    resetPin.isPending;
  const actionError =
    activate.error ?? deactivate.error ?? setRoles.error ?? resetPassword.error ?? resetPin.error;
  const closeAction = () => {
    setAction(null);
    setTemporaryPassword('');
    setTemporaryPin('');
  };
  const blocking = action !== null;
  return (
    <>
      <Dialog
        open={id !== null && !blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
        }}
      >
        <SheetContent
          title={data === undefined ? t('identity.users.details') : data.displayName}
          closeLabel={t('app.close')}
        >
          {detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {data !== undefined && (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge isActive={data.isActive} />
                {data.mustChangePassword && (
                  <Badge variant="secondary">{t('identity.users.mustChangePassword')}</Badge>
                )}
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                <dt className="text-muted-foreground">{t('identity.users.userName')}</dt>
                <dd dir="ltr" className="font-mono">
                  {data.userName}
                </dd>
                <dt className="text-muted-foreground">{t('identity.users.displayName')}</dt>
                <dd>{data.displayName}</dd>
                <dt className="text-muted-foreground">{t('identity.users.roles')}</dt>
                <dd>{roleNames.length === 0 ? t('identity.users.noRoles') : roleNames.join('، ')}</dd>
                <dt className="text-muted-foreground">{t('identity.users.lastLogin')}</dt>
                <dd>{formatJalaliDateTime(data.lastLoginAtUtc) || '—'}</dd>
                <dt className="text-muted-foreground">{t('identity.users.lockout')}</dt>
                <dd>
                  {data.lockoutEndUtc === null
                    ? '—'
                    : t('identity.users.lockedUntil', { when: formatJalaliDateTime(data.lockoutEndUtc) })}
                </dd>
              </dl>
              <UserSheetActions
                data={data}
                onAction={(next) => {
                  if (next === 'roles') setRoleIds([...data.roleIds]);
                  setAction(next);
                }}
              />
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && (
        <UserActionDialogs
          action={action}
          roles={roles}
          roleIds={roleIds}
          setRoleIds={setRoleIds}
          temporaryPassword={temporaryPassword}
          setTemporaryPassword={setTemporaryPassword}
          temporaryPin={temporaryPin}
          setTemporaryPin={setTemporaryPin}
          pending={pending}
          error={actionError}
          onClose={closeAction}
          onActivate={(changeReason) => {
            activate.mutate(
              { id: data.id, rowVersion: data.rowVersion, changeReason },
              { onSuccess: closeAction },
            );
          }}
          onDeactivate={(changeReason) => {
            deactivate.mutate(
              { id: data.id, rowVersion: data.rowVersion, changeReason },
              { onSuccess: closeAction },
            );
          }}
          onSetRoles={(changeReason) => {
            setRoles.mutate(
              { id: data.id, rowVersion: data.rowVersion, roleIds, changeReason },
              { onSuccess: closeAction },
            );
          }}
          onResetPassword={(changeReason) => {
            resetPassword.mutate(
              { id: data.id, rowVersion: data.rowVersion, body: { temporaryPassword, changeReason } },
              { onSuccess: closeAction },
            );
          }}
          onResetPin={(changeReason) => {
            resetPin.mutate(
              { id: data.id, rowVersion: data.rowVersion, body: { temporaryPin, changeReason } },
              { onSuccess: closeAction },
            );
          }}
        />
      )}
    </>
  );
}
