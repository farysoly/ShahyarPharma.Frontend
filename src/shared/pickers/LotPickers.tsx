import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';

import { usePickerContainers, usePickerLocations, usePickerLots } from './api/inventory';
import { SearchSelect } from './SearchSelect';

export function LotPicker({
  id,
  label,
  value,
  onChange,
  itemId,
  required,
  error,
  disabled,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (id: string) => void;
  readonly itemId?: string;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const parsedItem = itemId === undefined || itemId === '' ? null : parseIntegerText(itemId);
  const lots = usePickerLots({
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(parsedItem === null ? {} : { itemId: parsedItem }),
  });
  const options = useMemo(
    () =>
      (lots.data?.items ?? []).map((row) => ({
        value: formatInteger(row.id),
        label: `${row.number} — ${row.statusCode} — ${row.expiryDate}`,
      })),
    [lots.data?.items],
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
      isPending={lots.isPending}
      truncated={(lots.data?.total ?? 0) > 100}
    />
  );
}

export function ContainerPicker({
  id,
  label,
  value,
  onChange,
  lotId,
  required = false,
  error,
  disabled = false,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (id: string) => void;
  readonly lotId: string;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const parsedLot = parseIntegerText(lotId);
  const containers = usePickerContainers(parsedLot);
  const options = useMemo(
    () =>
      (containers.data ?? []).map((row) => ({
        value: formatInteger(row.id),
        label: `${formatInteger(row.no)}${row.locationCode === null || row.locationCode === '' ? '' : ` — ${row.locationCode}`} (${row.qty})`,
      })),
    [containers.data],
  );
  return (
    <SearchSelect
      id={id}
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      required={required}
      error={error}
      disabled={disabled || parsedLot === null}
      isPending={containers.isPending}
      searchable={false}
    />
  );
}

export function LocationPicker({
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
  const locations = usePickerLocations(searchTerm === '' ? undefined : searchTerm);
  const options = useMemo(
    () =>
      (locations.data?.items ?? []).map((row) => ({
        value: formatInteger(row.id),
        label: `${row.code} — ${row.name}`,
      })),
    [locations.data?.items],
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
      isPending={locations.isPending}
      truncated={(locations.data?.total ?? 0) > 100}
    />
  );
}
