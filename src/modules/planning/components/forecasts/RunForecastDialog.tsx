import { problemMessage } from '@shahyar/api';
import { IntegerField } from '@shahyar/form-fields';
import { formatInteger, parseIntegerText, toLatinDigits, todayJalali } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formFooterClass, formGridClass } from '../../../../shared/form';
import { useRunForecast } from '../../api';
import { MonthYearFields } from '../MonthYearFields';

function previousJalaliMonth(): { year: string; month: string } {
  const today = todayJalali();
  const month = today.jm === 1 ? 12 : today.jm - 1;
  const year = today.jm === 1 ? today.jy - 1 : today.jy;
  return { year: toLatinDigits(formatInteger(year)), month: toLatinDigits(formatInteger(month)) };
}

export function RunForecastDialog({
  open,
  onOpenChange,
  defaultYear,
  defaultMonth,
  defaultHorizon,
  suggestedLabel,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly defaultYear?: string;
  readonly defaultMonth?: string;
  readonly defaultHorizon?: string;
  readonly suggestedLabel?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <RunForecastInner
          onOpenChange={onOpenChange}
          {...(defaultYear === undefined ? {} : { defaultYear })}
          {...(defaultMonth === undefined ? {} : { defaultMonth })}
          {...(defaultHorizon === undefined ? {} : { defaultHorizon })}
          {...(suggestedLabel === undefined ? {} : { suggestedLabel })}
        />
      ) : null}
    </Dialog>
  );
}

function RunForecastInner({
  onOpenChange,
  defaultYear,
  defaultMonth,
  defaultHorizon,
  suggestedLabel,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly defaultYear?: string;
  readonly defaultMonth?: string;
  readonly defaultHorizon?: string;
  readonly suggestedLabel?: string;
}) {
  const { t } = useTranslation();
  const run = useRunForecast();
  const fallback = previousJalaliMonth();
  const [year, setYear] = useState(defaultYear ?? fallback.year);
  const [month, setMonth] = useState(defaultMonth ?? fallback.month);
  const [horizon, setHorizon] = useState(defaultHorizon ?? '');
  const submit = () => {
    const baseYear = parseIntegerText(year);
    const baseMonth = parseIntegerText(month);
    if (baseYear === null || baseMonth === null) return;
    const horizonMonths = parseIntegerText(horizon);
    run.mutate(
      {
        baseYear,
        baseMonth,
        horizonMonths,
        productIds: null,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };
  return (
    <DialogContent title={t('planning.run')} closeLabel={t('app.close')}>
      {run.isError && <Alert variant="destructive">{problemMessage(run.error)}</Alert>}
      <p className="text-sm text-muted-foreground">{t('planning.baseMonthHint')}</p>
      {suggestedLabel !== undefined && suggestedLabel !== '' ? (
        <p className="text-sm font-medium">{t('planning.baseMonthSuggested', { month: suggestedLabel })}</p>
      ) : null}
      <form
        className={formGridClass}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <MonthYearFields
          idPrefix="pln-run-base"
          yearLabel={t('planning.year')}
          monthFieldLabel={t('planning.baseMonth')}
          year={year}
          month={month}
          onYearChange={setYear}
          onMonthChange={setMonth}
          required
        />
        <IntegerField
          id="pln-run-horizon"
          label={t('planning.horizon')}
          value={horizon}
          onChange={setHorizon}
        />
        <p className="text-xs text-muted-foreground">{t('planning.horizonOptional')}</p>
        <div className={formFooterClass}>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('planning.cancel')}
          </Button>
          <Button type="submit" disabled={run.isPending}>
            {t('planning.run')}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
