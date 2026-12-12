import { useMemo } from 'react';

import { useCodeLabel } from '../labels';
import { usePickerUnits, type PickerUnit } from './api/units';

/** Persian unit name for tables (selects may still show «گرم (G)»). */
export function useUnitName(): {
  readonly nameById: (id: number) => string;
  readonly nameByCode: (code: string | null | undefined) => string;
} {
  const units = usePickerUnits();
  const { label } = useCodeLabel();
  const byId = useMemo(() => {
    const map = new Map<number, PickerUnit>();
    for (const unit of units.data?.items ?? []) {
      map.set(unit.id, unit);
    }
    return map;
  }, [units.data?.items]);
  const byCode = useMemo(() => {
    const map = new Map<string, PickerUnit>();
    for (const unit of units.data?.items ?? []) {
      map.set(unit.code, unit);
    }
    return map;
  }, [units.data?.items]);
  return {
    nameById: (id) => {
      const unit = byId.get(id);
      if (unit === undefined) return '';
      return displayUnitName(unit.nameFa, unit.code, label);
    },
    nameByCode: (code) => {
      if (code === null || code === undefined || code === '') return '';
      const unit = byCode.get(code);
      return displayUnitName(unit?.nameFa ?? '', code, label);
    },
  };
}

function displayUnitName(
  nameFa: string,
  code: string,
  label: (kind: 'unit', code: string) => string,
): string {
  const named = nameFa.trim();
  const unitCode = code.trim();
  if (named !== '' && named.toUpperCase() !== unitCode.toUpperCase()) {
    return named;
  }
  const fromCode = label('unit', unitCode);
  if (fromCode !== '' && fromCode !== unitCode) return fromCode;
  const upper = unitCode.toUpperCase();
  if (upper !== unitCode) {
    const fromUpper = label('unit', upper);
    if (fromUpper !== '' && fromUpper !== upper) return fromUpper;
  }
  return named;
}
