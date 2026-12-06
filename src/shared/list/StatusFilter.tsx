import { SelectField } from '@shahyar/form-fields';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { usePickerStatusSet, usePickerStatusSets } from '../pickers';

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
  const sets = usePickerStatusSets();
  const setId = (sets.data?.items ?? []).find((row) => row.entityType === entityType)?.id ?? null;
  const detail = usePickerStatusSet(setId);
  const options = useMemo(
    () => [
      { value: ALL, label: t('list.allStatuses') },
      ...(detail.data?.statuses ?? [])
        .filter((row) => row.isActive)
        .map((row) => ({ value: row.code, label: row.name })),
    ],
    [detail.data?.statuses, t],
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
        disabled={detail.isPending}
        {...(detail.isPending ? { placeholder: t('list.loading') } : {})}
      />
    </div>
  );
}
