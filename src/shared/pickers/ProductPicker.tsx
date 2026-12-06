import { formatInteger } from '@shahyar/lib';
import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';

import { usePickerProducts } from './api/catalog';
import { codeName } from './query';
import { SearchSelect } from './SearchSelect';

export function ProductPicker({
  id,
  label,
  value,
  onChange,
  required,
  error,
  disabled,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (itemId: string) => void;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const products = usePickerProducts(searchTerm === '' ? undefined : searchTerm);
  const options = useMemo(
    () =>
      (products.data?.items ?? []).map((row) => ({
        value: formatInteger(row.itemId),
        label: codeName(row.code, row.name),
      })),
    [products.data?.items],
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
      isPending={products.isPending}
      truncated={(products.data?.total ?? 0) > 100}
    />
  );
}
