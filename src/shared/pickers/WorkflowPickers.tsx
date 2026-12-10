import { SelectField } from '@shahyar/form-fields';
import { Badge, Button } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../labels';
import { usePickerStatusSet, usePickerStatusSets } from './api/workflow';
import { queryIsLoading } from './query';
import { useEntityStatusSet } from './useEntityStatusSet';

export function StatusSetCodeSelect({
  id,
  label: fieldLabel,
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
  const { label } = useCodeLabel();
  const sets = usePickerStatusSets();
  const loading = queryIsLoading(sets);
  const options = useMemo(
    () =>
      (sets.data?.items ?? []).map((row) => {
        const named = label('statusSet', row.code);
        return { value: row.code, label: named === row.code ? row.name : named };
      }),
    [label, sets.data?.items],
  );
  return (
    <SelectField
      id={id}
      label={fieldLabel}
      required={required}
      error={error}
      disabled={disabled || loading}
      options={options}
      value={value}
      onChange={onChange}
      {...(loading || options.length > 0 ? {} : { placeholder: t('picker.empty') })}
    />
  );
}

export function StatusCodeSelect({
  id,
  label: fieldLabel,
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
  const { label } = useCodeLabel();
  const sets = usePickerStatusSets();
  const setId = (sets.data?.items ?? []).find((row) => row.code === statusSetCode)?.id ?? null;
  const detail = usePickerStatusSet(setId);
  const waiting = statusSetCode === '';
  const loading = queryIsLoading(sets) || queryIsLoading(detail);
  const options = useMemo(
    () =>
      (detail.data?.statuses ?? [])
        .filter((row) => row.isActive)
        .map((row) => ({ value: row.code, label: label('status', row.code) })),
    [detail.data?.statuses, label],
  );
  const placeholder = waiting
    ? t('picker.waitStatusSet')
    : loading
      ? t('picker.loading')
      : options.length === 0
        ? t('picker.empty')
        : undefined;
  return (
    <SelectField
      id={id}
      label={fieldLabel}
      required={required}
      error={error}
      disabled={disabled || waiting || loading}
      options={options}
      value={value}
      onChange={onChange}
      {...(placeholder === undefined ? {} : { placeholder })}
    />
  );
}

export function StatusCodeMultiSelect({
  id,
  label: fieldLabel,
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
  const { label } = useCodeLabel();
  const [pending, setPending] = useState('');
  const { statuses, isPending: loading } = useEntityStatusSet(entityType);
  const options = statuses
    .filter((row) => row.isActive)
    .map((row) => ({ value: row.code, label: label('status', row.code) }));
  const remaining = options.filter((row) => !values.includes(row.value));
  const placeholder = loading ? t('picker.loading') : remaining.length === 0 ? t('picker.empty') : undefined;
  return (
    <div className="grid gap-2">
      <SelectField
        id={id}
        label={fieldLabel}
        disabled={disabled || loading}
        options={remaining}
        value={pending}
        onChange={(code) => {
          if (code === '' || values.includes(code)) return;
          onChange([...values, code]);
          setPending('');
        }}
        {...(placeholder === undefined ? {} : { placeholder })}
      />
      <div className="flex flex-wrap gap-2">
        {values.map((code) => (
          <Badge key={code} variant="outline" className="flex items-center gap-1">
            <span>{label('status', code)}</span>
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
