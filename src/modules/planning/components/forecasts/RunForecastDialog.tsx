import { problemMessage } from '@shahyar/api';
import { IntegerField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useRunForecast } from '../../api';
import { MonthYearFields } from '../MonthYearFields';

export function RunForecastDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const run = useRunForecast();
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [horizon, setHorizon] = useState('');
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
          setYear('');
          setMonth('');
          setHorizon('');
        },
      },
    );
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('planning.run')} closeLabel={t('app.close')}>
        {run.isError && <Alert variant="destructive">{problemMessage(run.error)}</Alert>}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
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
          <div className="flex justify-end gap-2">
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
    </Dialog>
  );
}
