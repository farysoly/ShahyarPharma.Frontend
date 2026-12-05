import { problemMessage } from '@shahyar/api';
import { FormField, ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateRole, useUpdateRole, type PermissionView, type RoleView } from '../../api';
import { CheckboxField } from '../CheckboxField';

function groupCode(code: string): string {
  const parts = code.split('.');
  return parts.length >= 2 ? `${parts[0] ?? ''}.${parts[1] ?? ''}` : code;
}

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
  const [key, setKey] = useState(role?.key ?? '');
  const [name, setName] = useState(role?.name ?? '');
  const [selected, setSelected] = useState<string[]>([...(role?.permissions ?? [])]);
  const [changeReason, setChangeReason] = useState('');
  const groups = useMemo(() => {
    const map = new Map<string, PermissionView[]>();
    for (const item of catalog) {
      const g = groupCode(item.code);
      const list = map.get(g) ?? [];
      list.push(item);
      map.set(g, list);
    }
    return [...map.entries()];
  }, [catalog]);
  const toggle = (code: string, on: boolean) => {
    setSelected((prev) => (on ? [...prev, code] : prev.filter((c) => c !== code)));
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next && role !== null) {
          setKey(role.key);
          setName(role.name);
          setSelected([...role.permissions]);
          setChangeReason('');
        }
        if (next && role === null) {
          setKey('');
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
      >
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (role === null) {
              create.mutate(
                { key: key.trim(), name: name.trim(), permissions: selected },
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
                body: { name: name.trim(), permissions: selected, changeReason },
              },
              {
                onSuccess: () => {
                  onOpenChange(false);
                },
              },
            );
          }}
        >
          <FormField
            id="id-role-key"
            label={t('identity.roles.key')}
            hint={t('identity.roles.keyHint')}
            required
          >
            <Input
              id="id-role-key"
              dir="ltr"
              className="font-mono"
              disabled={role !== null}
              value={key}
              onChange={(e) => {
                setKey(e.target.value);
              }}
            />
          </FormField>
          <FormField id="id-role-name" label={t('identity.roles.name')} required>
            <Input
              id="id-role-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
              }}
            />
          </FormField>
          <fieldset className="grid max-h-80 gap-3 overflow-auto rounded-md border p-3">
            <legend className="px-1 text-sm font-medium">{t('identity.roles.permissions')}</legend>
            {groups.map(([group, items]) => (
              <div key={group} className="grid gap-1">
                <p className="text-xs font-semibold text-muted-foreground">{group}</p>
                {items.map((item) => (
                  <CheckboxField
                    key={item.code}
                    id={`id-perm-${item.code}`}
                    label={item.description === '' ? item.code : item.description}
                    checked={selected.includes(item.code)}
                    onChange={(on) => {
                      toggle(item.code, on);
                    }}
                  />
                ))}
              </div>
            ))}
          </fieldset>
          {role !== null && (
            <ReasonField id="id-role-reason" value={changeReason} onChange={setChangeReason} required />
          )}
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
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
