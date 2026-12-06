import { Input } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { FilledIcon } from './FilledIcon';

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly placeholder?: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="relative w-56 shrink-0">
      <FilledIcon
        name="search"
        size={15}
        className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        aria-label={placeholder ?? t('list.search')}
        placeholder={placeholder ?? t('list.search')}
        className="w-56 ps-8 pe-8"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
      />
      {value !== '' ? (
        <button
          type="button"
          className="absolute end-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label={t('list.clearSearch')}
          onClick={() => {
            onChange('');
          }}
        >
          ×
        </button>
      ) : null}
    </div>
  );
}
