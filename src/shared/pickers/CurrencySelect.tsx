import { SelectField } from '@shahyar/form-fields';
import { useTranslation } from 'react-i18next';

const CODES = ['IRR', 'USD', 'EUR', 'AED'] as const;

export function CurrencySelect({
  id,
  label,
  value,
  onChange,
  error,
  disabled = false,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (code: string) => void;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const options = CODES.map((code) => ({
    value: code,
    label: t(`picker.currency.${code.toLowerCase()}`, { defaultValue: code }),
  }));
  return (
    <SelectField
      id={id}
      label={label}
      options={options}
      value={value}
      onChange={onChange}
      error={error}
      disabled={disabled}
    />
  );
}
