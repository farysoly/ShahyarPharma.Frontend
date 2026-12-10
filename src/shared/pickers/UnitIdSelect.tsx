import { SelectField, type SelectOption } from '@shahyar/form-fields';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../ids';
import { usePickerUnits } from './api/units';
import { queryIsLoading } from './query';

export function UnitIdSelect({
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
  readonly onChange: (id: string) => void;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const units = usePickerUnits();
  const loading = queryIsLoading(units);
  const items = useMemo(() => units.data?.items ?? [], [units.data?.items]);
  const options: SelectOption[] = items
    .filter((u) => u.isActive || toIdValue(u.id) === value)
    .map((u) => ({
      value: toIdValue(u.id),
      label: `${u.nameFa} (${u.code})`,
      disabled: !u.isActive,
    }));
  return (
    <SelectField
      id={id}
      label={label}
      required={required}
      error={error}
      disabled={disabled || loading}
      options={options}
      value={value}
      onChange={onChange}
      {...(loading ? { placeholder: t('picker.loading') } : {})}
    />
  );
}
