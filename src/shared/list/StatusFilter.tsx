import { SelectField } from '@shahyar/form-fields';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../labels';
import { useEntityStatusSet } from '../pickers';

const ALL = '__all__';

export function StatusFilter({
  id,
  entityType,
  value,
  onChange,
}: {
  readonly id: string;
  readonly entityType: string;
  readonly value: string;
  readonly onChange: (code: string) => void;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const { statuses, isPending } = useEntityStatusSet(entityType);
  const options = useMemo(
    () => [
      { value: ALL, label: t('list.allStatuses') },
      ...statuses
        .filter((row) => row.isActive)
        .map((row) => ({ value: row.code, label: label('status', row.code) })),
    ],
    [statuses, label, t],
  );
  return (
    <div className="w-44 shrink-0">
      <SelectField
        id={id}
        label={t('list.status')}
        options={options}
        value={value === '' ? ALL : value}
        onChange={(next) => {
          onChange(next === ALL ? '' : next);
        }}
        disabled={isPending}
        {...(isPending ? { placeholder: t('list.loading') } : {})}
      />
    </div>
  );
}
