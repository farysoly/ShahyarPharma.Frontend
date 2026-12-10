import { formatInteger } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { PermissionView } from '../../api';
import { CheckboxField } from '../CheckboxField';

export function RolePermissionGroup({
  groupLabel,
  items,
  groupSelectedCount,
  groupTotal,
  selected,
  onToggle,
  onToggleGroup,
}: {
  readonly groupLabel: string;
  readonly items: readonly PermissionView[];
  readonly groupSelectedCount: number;
  readonly groupTotal: number;
  readonly selected: ReadonlySet<string>;
  readonly onToggle: (code: string, on: boolean) => void;
  readonly onToggleGroup: (on: boolean) => void;
}) {
  const { t } = useTranslation();
  const allOn = groupSelectedCount === groupTotal && groupTotal > 0;
  return (
    <div className="grid gap-2">
      <div className="sticky top-[3.25rem] z-10 flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background py-2">
        <h4 className="text-xs font-semibold text-foreground">{groupLabel}</h4>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {t('identity.roles.groupPicked', {
              selected: formatInteger(groupSelectedCount),
              total: formatInteger(groupTotal),
            })}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onToggleGroup(!allOn);
            }}
          >
            {allOn ? t('identity.roles.clearGroup') : t('identity.roles.selectGroup')}
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <CheckboxField
            key={item.code}
            id={`id-perm-${item.code}`}
            label={item.description === '' ? item.code : item.description}
            checked={selected.has(item.code)}
            onChange={(on) => {
              onToggle(item.code, on);
            }}
          />
        ))}
      </div>
    </div>
  );
}
