import { useDebouncedValue } from '@shahyar/hooks';
import { formatJalaliDate, parseIntegerText } from '@shahyar/lib';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../ids';
import { formatContainerLabel, useCodeLabel } from '../labels';
import { usePickerContainers, usePickerLocations, usePickerLots } from './api/inventory';
import { queryIsLoading } from './query';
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
  const { label: codeLabel } = useCodeLabel();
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
        value: toIdValue(row.id),
        label: `${row.number} — ${codeLabel('status', row.statusCode)} — ${formatJalaliDate(row.expiryDate)}`,
      })),
    [codeLabel, lots.data?.items],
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
  const { t } = useTranslation();
  const { label: codeLabel } = useCodeLabel();
  const parsedLot = parseIntegerText(lotId);
  const containers = usePickerContainers(parsedLot);
  const options = useMemo(
    () =>
      (containers.data ?? []).map((row) => {
        const caption = formatContainerLabel(t('inventory.stock.container'), row.no);
        const code = row.locationCode?.trim() ?? '';
        if (code === '') return { value: toIdValue(row.id), label: caption };
        const zone = codeLabel('zone', code);
        if (zone === '' || zone === code) return { value: toIdValue(row.id), label: caption };
        return { value: toIdValue(row.id), label: `${caption} — ${zone}` };
      }),
    [codeLabel, containers.data, t],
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
      isLoading={queryIsLoading(containers)}
      waitPlaceholder={parsedLot === null ? t('picker.waitLot') : undefined}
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
        value: toIdValue(row.id),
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
      isLoading={queryIsLoading(locations)}
      truncated={(locations.data?.total ?? 0) > 100}
    />
  );
}
