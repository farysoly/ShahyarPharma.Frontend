import { SelectField } from '@shahyar/form-fields';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { queryIsLoading, usePickerUnits } from '../../../shared/pickers';
import { useUnitConversions, type UnitConversionView } from '../api';

export function UnitPairFields({
  fromUnitCode,
  toUnitCode,
  onFromChange,
  onToChange,
  disabled,
}: {
  readonly fromUnitCode: string;
  readonly toUnitCode: string;
  readonly onFromChange: (code: string) => void;
  readonly onToChange: (code: string) => void;
  readonly disabled: boolean;
}) {
  const { t } = useTranslation();
  const units = usePickerUnits();
  const loading = queryIsLoading(units);
  const existing = useUnitConversions({ page: 1, pageSize: 200 });
  const items = units.data?.items ?? [];
  const fromOptions = items
    .filter((u) => u.isActive)
    .map((u) => ({ value: u.code, label: `${u.nameFa} (${u.code})` }));
  const from = items.find((u) => u.code === fromUnitCode);
  const taken = useMemo(
    () => takenCodes(fromUnitCode, existing.data?.items ?? []),
    [fromUnitCode, existing.data?.items],
  );
  const toOptions = items
    .filter((u) => {
      if (!u.isActive || from === undefined) return false;
      return u.dimensionCode === from.dimensionCode && u.code !== from.code;
    })
    .map((u) => ({
      value: u.code,
      label: taken.has(u.code)
        ? `${u.nameFa} (${u.code}) — ${t('picker.alreadyPaired')}`
        : `${u.nameFa} (${u.code})`,
      disabled: taken.has(u.code),
    }));
  return (
    <>
      <SelectField
        id="ref-conv-from"
        label={t('ref.conv.from')}
        required
        disabled={disabled || loading}
        options={fromOptions}
        value={fromUnitCode}
        onChange={(code) => {
          onFromChange(code);
          onToChange('');
        }}
        {...(loading ? { placeholder: t('picker.loading') } : {})}
      />
      <SelectField
        id="ref-conv-to"
        label={t('ref.conv.to')}
        required
        disabled={disabled || fromUnitCode === ''}
        options={toOptions}
        value={toUnitCode}
        onChange={onToChange}
        placeholder={fromUnitCode === '' ? t('ref.conv.pickFromFirst') : t('picker.empty')}
      />
      {fromUnitCode !== '' && toOptions.length === 0 && (
        <p className="text-xs text-muted-foreground">{t('ref.conv.noMatch')}</p>
      )}
    </>
  );
}

function takenCodes(fromCode: string, pairs: readonly UnitConversionView[]): ReadonlySet<string> {
  const set = new Set<string>();
  if (fromCode === '') return set;
  for (const pair of pairs) {
    if (!pair.isActive) continue;
    if (pair.fromUnitCode === fromCode) set.add(pair.toUnitCode);
    if (pair.toUnitCode === fromCode) set.add(pair.fromUnitCode);
  }
  return set;
}
