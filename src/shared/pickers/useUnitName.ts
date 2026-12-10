import { useMemo } from 'react';

import { useCodeLabel } from '../labels';
import { usePickerUnits } from './api/units';

/** Persian unit name for tables (selects may still show «گرم (G)»). */
export function useUnitName(): {
  readonly nameById: (id: number) => string;
  readonly nameByCode: (code: string | null | undefined) => string;
} {
  const units = usePickerUnits();
  const { label } = useCodeLabel();
  const byId = useMemo(() => {
    const map = new Map<number, string>();
    for (const unit of units.data?.items ?? []) {
      map.set(unit.id, unit.nameFa);
    }
    return map;
  }, [units.data?.items]);
  const byCode = useMemo(() => {
    const map = new Map<string, string>();
    for (const unit of units.data?.items ?? []) {
      map.set(unit.code, unit.nameFa);
    }
    return map;
  }, [units.data?.items]);
  return {
    nameById: (id) => byId.get(id) ?? '',
    nameByCode: (code) => {
      if (code === null || code === undefined || code === '') return '';
      return byCode.get(code) ?? label('unit', code);
    },
  };
}
