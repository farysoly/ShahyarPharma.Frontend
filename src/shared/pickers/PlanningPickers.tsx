import { formatInteger } from '@shahyar/lib';
import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';

import { usePickerMps, usePickerPlannedBatches } from './api/planning';
import { SearchSelect } from './SearchSelect';

export function PlannedBatchPicker({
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
  const batches = usePickerPlannedBatches();
  const options = useMemo(() => {
    const rows = batches.data?.items ?? [];
    const filtered =
      searchTerm === ''
        ? rows
        : rows.filter((row) => {
            const hay = `${row.mpsNumber} ${row.productName} ${row.batchNumber ?? ''}`.toLowerCase();
            return hay.includes(searchTerm.toLowerCase());
          });
    return filtered.map((row) => ({
      value: formatInteger(row.id),
      label: `${row.productName}${row.batchNumber === null || row.batchNumber === '' ? '' : ` — ${row.batchNumber}`} (${row.mpsNumber})`,
    }));
  }, [batches.data?.items, searchTerm]);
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
      isPending={batches.isPending}
      truncated={(batches.data?.total ?? 0) > 100}
    />
  );
}

export function MpsPicker({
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
  const mps = usePickerMps(searchTerm === '' ? undefined : searchTerm);
  const options = useMemo(
    () =>
      (mps.data?.items ?? []).map((row) => ({
        value: formatInteger(row.id),
        label: `${row.number}${row.statusName === null || row.statusName === '' ? '' : ` — ${row.statusName}`}`,
      })),
    [mps.data?.items],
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
      isPending={mps.isPending}
      truncated={(mps.data?.total ?? 0) > 100}
    />
  );
}
