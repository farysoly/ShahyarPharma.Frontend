import { problemMessage } from '@shahyar/api';
import { FormField, IntegerField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useCreateMps } from '../../api';
import { MonthYearFields } from '../MonthYearFields';

export function CreateMpsDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateMps();
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [horizon, setHorizon] = useState('');
  const [notes, setNotes] = useState('');
  const submit = () => {
    const periodFromYear = parseIntegerText(year);
    const periodFromMonth = parseIntegerText(month);
    if (periodFromYear === null || periodFromMonth === null) return;
    create.mutate(
      {
        periodFromYear,
        periodFromMonth,
        horizonMonths: parseIntegerText(horizon),
        notes: notes.trim() === '' ? null : notes.trim(),
      },
      {
        onSuccess: (id) => {
          onOpenChange(false);
          void navigate({ to: '/planning/mps/$mpsId', params: { mpsId: toIdValue(id) } });
        },
      },
    );
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('planning.createMps')} closeLabel={t('app.close')}>
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <MonthYearFields
            idPrefix="pln-mps-from"
            yearLabel={t('planning.year')}
            monthFieldLabel={t('planning.periodFrom')}
            year={year}
            month={month}
            onYearChange={setYear}
            onMonthChange={setMonth}
            required
          />
          <IntegerField
            id="pln-mps-horizon"
            label={t('planning.horizon')}
            value={horizon}
            onChange={setHorizon}
          />
          <p className="text-xs text-muted-foreground">{t('planning.horizonOptional')}</p>
          <FormField id="pln-mps-notes" label={t('planning.notes')}>
            <Input
              id="pln-mps-notes"
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
              }}
            />
          </FormField>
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
            <Button type="submit" disabled={create.isPending}>
              {t('planning.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
