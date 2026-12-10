import { useDebouncedValue } from '@shahyar/hooks';
import { useMemo, useState } from 'react';

import { toIdValue } from '../ids';
import { usePickerItems } from './api/items';
import { codeName, queryIsLoading } from './query';
import { SearchSelect } from './SearchSelect';

export function ItemPicker({
  id,
  label,
  value,
  onChange,
  onItemChosen,
  itemTypeCodes,
  typeCodes,
  excludeItemIds,
  excludeItemId,
  excludeItemTypeCodes,
  required,
  error,
  disabled,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (itemId: string) => void;
  readonly onItemChosen?: (item: { itemId: string; baseUnitId: string }) => void;
  readonly itemTypeCodes?: readonly string[];
  readonly typeCodes?: readonly string[];
  readonly excludeItemIds?: readonly number[];
  readonly excludeItemId?: string;
  readonly excludeItemTypeCodes?: readonly string[];
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const codes = itemTypeCodes ?? typeCodes;
  const items = usePickerItems({
    ...(searchTerm === '' ? {} : { search: searchTerm }),
    ...(codes === undefined || codes.length === 0 ? {} : { itemTypeCodes: codes }),
  });
  const excluded = useMemo(() => new Set(excludeItemIds ?? []), [excludeItemIds]);
  const excludedTypes = useMemo(() => new Set(excludeItemTypeCodes ?? []), [excludeItemTypeCodes]);
  const skip = excludeItemId === undefined || excludeItemId === '' ? null : excludeItemId;
  const options = useMemo(
    () =>
      items.data.items
        .filter((item) => !excluded.has(item.id))
        .filter((item) => skip === null || toIdValue(item.id) !== skip)
        .filter((item) => {
          const type = item.itemTypeCode;
          return type === null || type === undefined || type === '' || !excludedTypes.has(type);
        })
        .map((item) => ({
          value: toIdValue(item.id),
          label: codeName(item.code, item.name),
        })),
    [excluded, excludedTypes, items.data.items, skip],
  );
  return (
    <SearchSelect
      id={id}
      label={label}
      value={value}
      onChange={(next) => {
        onChange(next);
        if (onItemChosen === undefined) return;
        if (next === '') {
          onItemChosen({ itemId: '', baseUnitId: '' });
          return;
        }
        const baseUnitId = items.data.items.find((row) => toIdValue(row.id) === next)?.baseUnitId ?? null;
        onItemChosen({ itemId: next, baseUnitId: baseUnitId === null ? '' : toIdValue(baseUnitId) });
      }}
      options={options}
      search={search}
      onSearchChange={setSearch}
      required={required}
      error={error}
      disabled={disabled}
      isLoading={queryIsLoading(items)}
      truncated={items.data.total > 100}
    />
  );
}
