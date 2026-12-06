import { SelectField } from '@shahyar/form-fields';
import { Badge, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePickerStatusSet, usePickerStatusSets } from './api/workflow';

export function StatusSetCodeSelect({
  id,
  label,
  value,
  onChange,
  required = false,
  error,
  disabled = false,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (code: string) => void;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const sets = usePickerStatusSets();
  const options = useMemo(
    () =>
      (sets.data?.items ?? []).map((row) => ({
        value: row.code,
        label: `${row.name} (${row.code})`,
      })),
    [sets.data?.items],
  );
  return (
    <SelectField
      id={id}
      label={label}
      required={required}
      error={error}
      disabled={disabled || sets.isPending}
      options={options}
      value={value}
      onChange={onChange}
      {...(sets.isPending ? { placeholder: t('picker.loading') } : {})}
    />
  );
}

export function StatusCodeSelect({
  id,
  label,
  value,
  onChange,
  statusSetCode,
  required = false,
  error,
  disabled = false,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (code: string) => void;
  readonly statusSetCode: string;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const sets = usePickerStatusSets();
  const setId = (sets.data?.items ?? []).find((row) => row.code === statusSetCode)?.id ?? null;
  const detail = usePickerStatusSet(setId);
  const options = useMemo(
    () =>
      (detail.data?.statuses ?? [])
        .filter((row) => row.isActive)
        .map((row) => ({ value: row.code, label: `${row.name} (${row.code})` })),
    [detail.data?.statuses],
  );
  return (
    <SelectField
      id={id}
      label={label}
      required={required}
      error={error}
      disabled={disabled || statusSetCode === '' || detail.isPending}
      options={options}
      value={value}
      onChange={onChange}
      {...(detail.isPending ? { placeholder: t('picker.loading') } : {})}
    />
  );
}

export function StatusCodeMultiSelect({
  id,
  label,
  values,
  onChange,
  entityType,
  disabled = false,
}: {
  readonly id: string;
  readonly label: string;
  readonly values: readonly string[];
  readonly onChange: (codes: readonly string[]) => void;
  readonly entityType: string;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const [pending, setPending] = useState('');
  const sets = usePickerStatusSets();
  const setId = (sets.data?.items ?? []).find((row) => row.entityType === entityType)?.id ?? null;
  const detail = usePickerStatusSet(setId);
  const options = (detail.data?.statuses ?? [])
    .filter((row) => row.isActive)
    .map((row) => ({ value: row.code, label: `${row.name} (${row.code})` }));
  return (
    <div className="grid gap-2">
      <SelectField
        id={id}
        label={label}
        disabled={disabled || detail.isPending}
        options={options.filter((row) => !values.includes(row.value))}
        value={pending}
        onChange={(code) => {
          if (code === '' || values.includes(code)) return;
          onChange([...values, code]);
          setPending('');
        }}
        {...(detail.isPending ? { placeholder: t('picker.loading') } : {})}
      />
      <div className="flex flex-wrap gap-2">
        {values.map((code) => (
          <Badge key={code} variant="outline" className="flex items-center gap-1">
            <span dir="ltr" className="font-mono">
              {code}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-auto px-1 py-0"
              disabled={disabled}
              onClick={() => {
                onChange(values.filter((entry) => entry !== code));
              }}
            >
              ×
            </Button>
          </Badge>
        ))}
      </div>
    </div>
  );
}
