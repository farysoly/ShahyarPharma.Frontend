import { formatInteger } from '@shahyar/lib';
import { Input } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FormSection } from '../../../../shared/form';
import type { PermissionView } from '../../api';
import { permissionGroupCode } from './permissionGroupCode';
import { permissionGroupLabel } from './permissionGroupLabel';
import { RolePermissionGroup } from './RolePermissionGroup';

export function RolePermissionsEditor({
  catalog,
  selected,
  onChange,
}: {
  readonly catalog: readonly PermissionView[];
  readonly selected: readonly string[];
  readonly onChange: (next: string[]) => void;
}) {
  const { t } = useTranslation();
  const [term, setTerm] = useState('');
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const groupMap = useMemo(() => {
    const map = new Map<string, PermissionView[]>();
    for (const item of catalog) {
      const g = permissionGroupCode(item.code);
      const list = map.get(g) ?? [];
      list.push(item);
      map.set(g, list);
    }
    return map;
  }, [catalog]);
  const groups = useMemo(() => [...groupMap.entries()], [groupMap]);
  const q = term.trim();
  const visible = useMemo(() => {
    if (q === '') return groups;
    const needle = q.toLowerCase();
    const out: [string, PermissionView[]][] = [];
    for (const [group, items] of groups) {
      const title = permissionGroupLabel(group, t).toLowerCase();
      if (title.includes(needle) || group.toLowerCase().includes(needle)) {
        out.push([group, [...items]]);
        continue;
      }
      const hits = items.filter(
        (item) => item.description.toLowerCase().includes(needle) || item.code.toLowerCase().includes(needle),
      );
      if (hits.length > 0) out.push([group, hits]);
    }
    return out;
  }, [groups, q, t]);
  const toggle = (code: string, on: boolean) => {
    if (on) {
      if (selectedSet.has(code)) return;
      onChange([...selected, code]);
      return;
    }
    onChange(selected.filter((c) => c !== code));
  };
  const toggleGroup = (items: readonly PermissionView[], on: boolean) => {
    const codes = items.map((item) => item.code);
    if (on) {
      const next = new Set(selected);
      for (const code of codes) next.add(code);
      onChange([...next]);
      return;
    }
    const drop = new Set(codes);
    onChange(selected.filter((c) => !drop.has(c)));
  };
  return (
    <FormSection title={t('identity.roles.permissions')}>
      <div className="sticky top-0 z-20 flex items-center gap-3 bg-background py-2">
        <Input
          id="id-role-perm-search"
          type="search"
          className="min-w-0 flex-1"
          aria-label={t('identity.roles.searchPermissions')}
          placeholder={t('identity.roles.searchPermissions')}
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault();
          }}
        />
        <p className="shrink-0 text-xs text-muted-foreground">
          {t('identity.roles.selectedCount', {
            selected: formatInteger(selected.length),
            total: formatInteger(catalog.length),
          })}
        </p>
      </div>
      <div className="grid min-h-[60vh] gap-6">
        {visible.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('identity.roles.noPermissionMatch')}</p>
        ) : (
          visible.map(([group, items]) => {
            const full = groupMap.get(group) ?? items;
            const groupSelectedCount = full.filter((item) => selectedSet.has(item.code)).length;
            return (
              <RolePermissionGroup
                key={group}
                groupLabel={permissionGroupLabel(group, t)}
                items={items}
                groupSelectedCount={groupSelectedCount}
                groupTotal={full.length}
                selected={selectedSet}
                onToggle={toggle}
                onToggleGroup={(on) => {
                  toggleGroup(full, on);
                }}
              />
            );
          })
        )}
      </div>
    </FormSection>
  );
}
