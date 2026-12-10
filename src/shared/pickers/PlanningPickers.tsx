import { useDebouncedValue } from '@shahyar/hooks';
import { formatInteger } from '@shahyar/lib';
import { useMemo, useState } from 'react';

import { toIdValue } from '../ids';
import { entityLabel } from '../labels';
import { useCodeLabel } from '../labels';
import { usePickerMps, usePickerPlannedBatches } from './api/planning';
import { queryIsLoading } from './query';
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
    return filtered.map((row) => {
      const batch = row.batchNumber?.trim() ?? '';
      const distinguisher =
        batch === '' ? `${formatInteger(row.plannedYear)}/${formatInteger(row.plannedMonth)}` : batch;
      return {
        value: toIdValue(row.id),
        label: `${entityLabel(row.productName)} — ${distinguisher}`,
      };
    });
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
      isLoading={queryIsLoading(batches)}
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
  const { label: statusLabel } = useCodeLabel();
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const mps = usePickerMps(searchTerm === '' ? undefined : searchTerm);
  const options = useMemo(
    () =>
      (mps.data?.items ?? []).map((row) => ({
        value: toIdValue(row.id),
        label: `${row.number} — ${statusLabel('status', row.statusCode)}`,
      })),
    [mps.data?.items, statusLabel],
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
      isLoading={queryIsLoading(mps)}
      truncated={(mps.data?.total ?? 0) > 100}
    />
  );
}
