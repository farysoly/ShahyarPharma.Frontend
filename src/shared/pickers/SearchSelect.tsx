import { SelectField, type SelectOption } from '@shahyar/form-fields';
import { Input } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

export function SearchSelect({
  id,
  label,
  value,
  onChange,
  options,
  search,
  onSearchChange,
  required = false,
  error,
  disabled = false,
  isPending = false,
  truncated = false,
  searchable = true,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (id: string) => void;
  readonly options: readonly SelectOption[];
  readonly search?: string;
  readonly onSearchChange?: (search: string) => void;
  readonly required?: boolean | undefined;
  readonly error?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly isPending?: boolean | undefined;
  readonly truncated?: boolean | undefined;
  readonly searchable?: boolean | undefined;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-2">
      {searchable && onSearchChange !== undefined && (
        <Input
          aria-label={t('picker.search')}
          placeholder={t('picker.search')}
          value={search ?? ''}
          disabled={disabled}
          onChange={(e) => {
            onSearchChange(e.target.value);
          }}
        />
      )}
      <SelectField
        id={id}
        label={label}
        required={required}
        error={error}
        disabled={disabled || isPending}
        options={options}
        value={value}
        onChange={onChange}
        placeholder={isPending ? t('picker.loading') : t('picker.empty')}
      />
      {truncated && <p className="text-xs text-muted-foreground">{t('picker.truncated')}</p>}
    </div>
  );
}
