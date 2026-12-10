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
  isLoading = false,
  waitPlaceholder,
  emptyPlaceholder,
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
  readonly isLoading?: boolean | undefined;
  readonly waitPlaceholder?: string | undefined;
  readonly emptyPlaceholder?: string | undefined;
  readonly truncated?: boolean | undefined;
  readonly searchable?: boolean | undefined;
}) {
  const { t } = useTranslation();
  const waiting = waitPlaceholder !== undefined;
  const placeholder = isLoading
    ? t('picker.loading')
    : waiting
      ? waitPlaceholder
      : options.length === 0
        ? (emptyPlaceholder ?? t('picker.empty'))
        : undefined;
  return (
    <div className="grid gap-2">
      <div
        className={
          searchable && onSearchChange !== undefined
            ? 'grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(10rem,14rem)] sm:items-end'
            : undefined
        }
      >
        <SelectField
          id={id}
          label={label}
          required={required}
          error={error}
          disabled={disabled || isLoading || waiting}
          options={options}
          value={value}
          onChange={onChange}
          {...(placeholder === undefined ? {} : { placeholder })}
        />
        {searchable && onSearchChange !== undefined ? (
          <Input
            aria-label={t('picker.search')}
            placeholder={t('picker.search')}
            value={search ?? ''}
            disabled={disabled || waiting}
            onChange={(e) => {
              onSearchChange(e.target.value);
            }}
          />
        ) : null}
      </div>
      {truncated && <p className="text-xs text-muted-foreground">{t('picker.truncated')}</p>}
    </div>
  );
}
