import { formatInteger } from '@shahyar/lib';
import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';

import { usePickerItems } from './api/items';
import { codeName } from './query';
import { SearchSelect } from './SearchSelect';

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
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const typeCode = itemTypeCodes?.[0];
  const items = usePickerItems({
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(typeCode === undefined || typeCode === '' ? {} : { itemTypeCode: typeCode }),
  });
  const options = useMemo(
    () =>
      (items.data?.items ?? []).map((item) => ({
        value: formatInteger(item.id),
        label: codeName(item.code, item.name),
      })),
    [items.data?.items],
  );
  return (
    <SearchSelect
      id={id}
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      search={search}
      onSearchChange={setSearch}
      required={required}
      error={error}
      disabled={disabled}
      isPending={items.isPending}
      truncated={(items.data?.total ?? 0) > 100}
    />
  );
}
