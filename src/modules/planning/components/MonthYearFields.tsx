import { IntegerField, SelectField } from '@shahyar/form-fields';
import { useTranslation } from 'react-i18next';

import { monthOptions } from '../monthOptions';

export function MonthYearFields({
  idPrefix,
  yearLabel,
  monthFieldLabel,
  year,
  month,
  onYearChange,
  onMonthChange,
  yearError,
  monthError,
  required,
  disabled,
}: {
  readonly idPrefix: string;
  readonly yearLabel: string;
  readonly monthFieldLabel: string;
  readonly year: string;
  readonly month: string;
  readonly onYearChange: (value: string) => void;
  readonly onMonthChange: (value: string) => void;
  readonly yearError?: string | undefined;
  readonly monthError?: string | undefined;
  readonly required?: boolean;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  const off = disabled ?? false;
  const need = required ?? false;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <IntegerField
        id={`${idPrefix}-year`}
        label={yearLabel}
        value={year}
        onChange={onYearChange}
        error={yearError}
        required={need}
        disabled={off}
      />
      <SelectField
        id={`${idPrefix}-month`}
        label={monthFieldLabel}
        options={monthOptions(t)}
        value={month}
        onChange={onMonthChange}
        error={monthError}
        required={need}
        disabled={off}
      />
    </div>
  );
}
