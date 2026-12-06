import { formatInteger } from '@shahyar/lib';
import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';

import { usePickerCustomers, usePickerSuppliers } from './api/partners';
import { codeName } from './query';
import { SearchSelect } from './SearchSelect';

export function SupplierPicker({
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
  readonly onChange: (id: string) => void;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const query = usePickerSuppliers(searchTerm === '' ? undefined : searchTerm);
  const options = useMemo(
    () =>
      (query.data?.items ?? []).map((row) => ({
        value: formatInteger(row.id),
        label: codeName(row.code, row.name),
      })),
    [query.data?.items],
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
      isPending={query.isPending}
      truncated={(query.data?.total ?? 0) > 100}
    />
  );
}

export function CustomerPicker({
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
  readonly onChange: (id: string) => void;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const query = usePickerCustomers(searchTerm === '' ? undefined : searchTerm);
  const options = useMemo(
    () =>
      (query.data?.items ?? []).map((row) => ({
        value: formatInteger(row.id),
        label: codeName(row.code, row.name),
      })),
    [query.data?.items],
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
      isPending={query.isPending}
      truncated={(query.data?.total ?? 0) > 100}
    />
  );
}
