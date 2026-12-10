import { FormErrorAlert, FormField } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  systemAuditReason,
} from '../../../../shared/form';
import { useCreateRole, useUpdateRole, type PermissionView, type RoleView } from '../../api';
import { RolePermissionsEditor } from './RolePermissionsEditor';

export function RoleFormDialog({
  open,
  onOpenChange,
  role,
  catalog,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly role: RoleView | null;
  readonly catalog: readonly PermissionView[];
}) {
  const { t } = useTranslation();
  const create = useCreateRole();
  const update = useUpdateRole();
  const mutation = role === null ? create : update;
  const [name, setName] = useState(role?.name ?? '');
  const [selected, setSelected] = useState<string[]>([...(role?.permissions ?? [])]);
  const [changeReason, setChangeReason] = useState('');
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next && role !== null) {
          setName(role.name);
          setSelected([...role.permissions]);
          setChangeReason('');
        }
        if (next && role === null) {
          setName('');
          setSelected([]);
          setChangeReason('');
        }
        onOpenChange(next);
      }}
    >
      <DialogContent
        title={role === null ? t('identity.roles.create') : t('identity.roles.edit')}
        closeLabel={t('app.close')}
        className="max-w-4xl"
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <form
          className={formGridClass}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (role === null) {
              create.mutate(
                { key: null, name: name.trim(), permissions: selected },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                  },
                },
              );
              return;
            }
            update.mutate(
              {
                id: role.id,
                rowVersion: role.rowVersion,
                body: {
                  name: name.trim(),
                  permissions: selected,
                  changeReason: systemAuditReason(changeReason),
                },
              },
              {
                onSuccess: () => {
                  onOpenChange(false);
                },
              },
            );
          }}
        >
          <FormField id="id-role-name" label={t('identity.roles.name')} required>
            <Input
              id="id-role-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
              }}
            />
          </FormField>
          <RolePermissionsEditor
            key={open ? String(role?.id ?? 'new') : 'closed'}
            catalog={catalog}
            selected={selected}
            onChange={setSelected}
          />
          {role !== null && (
            <ChangeReasonField id="id-role-reason" value={changeReason} onChange={setChangeReason} required />
          )}
          <div className={formFooterClass}>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {t('app.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
