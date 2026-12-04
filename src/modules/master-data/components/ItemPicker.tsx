import { SelectField } from '@shahyar/form-fields';
import { useDebouncedValue } from '@shahyar/hooks';
import { Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useItems } from '../api';

export function ItemPicker({
  id,
  label,
  value,
  onChange,
  itemTypeCodes,
  required,
  error,
  disabled,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (itemId: string) => void;
  readonly itemTypeCodes?: readonly string[];
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const typeCode = itemTypeCodes?.[0];
  const items = useItems({
    page: 1,
    pageSize: 100,
    isActive: true,
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(typeCode === undefined || typeCode === '' ? {} : { itemTypeCode: typeCode }),
  });
  const options = (items.data?.items ?? []).map((item) => ({
    value: String(item.id),
    label: item.code === null || item.code === '' ? item.name : `${item.code} — ${item.name}`,
  }));
  const truncated = (items.data?.total ?? 0) > 100;
  return (
    <div className="grid gap-2">
      <Input
        aria-label={t('app.search')}
        placeholder={t('app.search')}
        value={search}
        disabled={disabled ?? false}
        onChange={(e) => {
          setSearch(e.target.value);
        }}
      />
      <SelectField
        id={id}
        label={label}
        required={required ?? false}
        error={error}
        disabled={disabled ?? false}
        options={options}
        value={value}
        onChange={onChange}
      />
      {truncated && <p className="text-xs text-muted-foreground">{t('masterData.itemPicker.truncated')}</p>}
    </div>
  );
}
