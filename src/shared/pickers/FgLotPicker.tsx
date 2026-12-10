import { parseIntegerText } from '@shahyar/lib';
import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';

import { toIdValue } from '../ids';
import { usePickerFgLots } from './api/finishedGoods';
import { queryIsLoading } from './query';
import { SearchSelect } from './SearchSelect';

export function FgLotPicker({
  id,
  label,
  value,
  onChange,
  productId,
  required,
  error,
  disabled,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (id: string) => void;
  readonly productId?: string;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const parsedProduct = productId === undefined || productId === '' ? null : parseIntegerText(productId);
  const lots = usePickerFgLots({
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(parsedProduct === null ? {} : { productId: parsedProduct }),
  });
  const options = useMemo(
    () =>
      (lots.data?.items ?? []).map((row) => ({
        value: toIdValue(row.id),
        label: `${row.number}${row.batchNumber === null || row.batchNumber === '' ? '' : ` — ${row.batchNumber}`}`,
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
      isLoading={queryIsLoading(lots)}
      truncated={(lots.data?.total ?? 0) > 100}
    />
  );
}
