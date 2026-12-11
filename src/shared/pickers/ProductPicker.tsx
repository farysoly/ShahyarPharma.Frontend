import { useDebouncedValue } from '@shahyar/hooks';
import { parseIntegerText } from '@shahyar/lib';
import { useMemo, useRef, useState } from 'react';

import { toIdValue } from '../ids';
import { usePickerProducts } from './api/catalog';
import { usePickerItemLoader } from './api/items';
import { codeName, queryIsLoading } from './query';
import { SearchSelect } from './SearchSelect';

export function ProductPicker({
  id,
  label,
  value,
  onChange,
  onItemChosen,
  required,
  error,
  disabled,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (itemId: string) => void;
  readonly onItemChosen?: (item: {
    itemId: string;
    baseUnitId: string;
    unitId: string;
    baseUnitLoadFailed?: boolean;
  }) => void;
  readonly required?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = useDebouncedValue(search.trim());
  const products = usePickerProducts(searchTerm === '' ? undefined : searchTerm);
  const loadItem = usePickerItemLoader();
  const choiceSeq = useRef(0);
  const options = useMemo(
    () =>
      (products.data?.items ?? []).map((row) => ({
        value: toIdValue(row.itemId),
        label: codeName(row.code, row.name),
      })),
    [products.data?.items],
  );
  return (
    <SearchSelect
      id={id}
      label={label}
      value={value}
      onChange={(next) => {
        onChange(next);
        if (onItemChosen === undefined) return;
        const seq = choiceSeq.current + 1;
        choiceSeq.current = seq;
        if (next === '') {
          onItemChosen({ itemId: '', baseUnitId: '', unitId: '', baseUnitLoadFailed: false });
          return;
        }
        const idValue = parseIntegerText(next);
        if (idValue === null) {
          onItemChosen({ itemId: next, baseUnitId: '', unitId: '', baseUnitLoadFailed: true });
          return;
        }
        void loadItem(idValue)
          .then((item) => {
            if (choiceSeq.current !== seq) return;
            const unitId = item.baseUnitId === null ? '' : toIdValue(item.baseUnitId);
            onItemChosen({
              itemId: next,
              baseUnitId: unitId,
              unitId,
              baseUnitLoadFailed: unitId === '',
            });
          })
          .catch(() => {
            if (choiceSeq.current !== seq) return;
            onItemChosen({ itemId: next, baseUnitId: '', unitId: '', baseUnitLoadFailed: true });
          });
      }}
      options={options}
      search={search}
      onSearchChange={setSearch}
      required={required}
      error={error}
      disabled={disabled}
      isLoading={queryIsLoading(products)}
      truncated={(products.data?.total ?? 0) > 100}
    />
  );
}
