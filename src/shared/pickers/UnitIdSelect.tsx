import { SelectField, type SelectOption } from '@shahyar/form-fields';
import { formatInteger } from '@shahyar/lib';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { usePickerUnits } from './api/units';

const DEFAULT_CODES = ['KG', 'G', 'L', 'EA'] as const;

export function UnitIdSelect({
  id,
  label,
  value,
  onChange,
  required = false,
  error,
  disabled = false,
  preferredCode = 'KG',
  autoSelect = true,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (id: string) => void;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
  readonly preferredCode?: string;
  readonly autoSelect?: boolean;
}) {
  const { t } = useTranslation();
  const units = usePickerUnits();
  const items = useMemo(() => units.data?.items ?? [], [units.data?.items]);
  const options: SelectOption[] = items
    .filter((u) => u.isActive || formatInteger(u.id) === value)
    .map((u) => ({
      value: formatInteger(u.id),
      label: `${u.nameFa} (${u.code})`,
      disabled: !u.isActive,
    }));
  useEffect(() => {
    if (!autoSelect || value !== '' || items.length === 0) return;
    const preferred =
      items.find((u) => u.isActive && u.code === preferredCode) ??
      items.find((u) => u.isActive && (DEFAULT_CODES as readonly string[]).includes(u.code)) ??
      items.find((u) => u.isActive);
    if (preferred !== undefined) onChange(formatInteger(preferred.id));
  }, [autoSelect, items, onChange, preferredCode, value]);
  return (
    <SelectField
      id={id}
      label={label}
      required={required}
      error={error}
      disabled={disabled || units.isPending}
      options={options}
      value={value}
      onChange={onChange}
      {...(units.isPending ? { placeholder: t('picker.loading') } : {})}
    />
  );
}
