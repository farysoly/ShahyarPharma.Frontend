import { CodeField, FormErrorAlert, FormField, ReasonField, SelectField } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateNumberSeries, useUpdateNumberSeries, type NumberSeriesView } from '../api';

const POLICIES = ['Never', 'Yearly', 'Monthly'] as const;

export function SeriesFormDialog({
  open,
  onOpenChange,
  series,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly series: NumberSeriesView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateNumberSeries();
  const update = useUpdateNumberSeries();
  const mutation = series === null ? create : update;
  const [code, setCode] = useState(series?.code ?? '');
  const [nameFa, setNameFa] = useState(series?.nameFa ?? '');
  const [pattern, setPattern] = useState(series?.pattern ?? '');
  const [resetPolicy, setResetPolicy] = useState(series?.resetPolicy ?? 'Never');
  const [changeReason, setChangeReason] = useState('');
  const policyOptions = POLICIES.map((p) => ({
    value: p,
    label: t(`ref.series.reset${p}`),
  }));
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setCode(series?.code ?? '');
          setNameFa(series?.nameFa ?? '');
          setPattern(series?.pattern ?? '');
          setResetPolicy(series?.resetPolicy ?? 'Never');
          setChangeReason('');
        }
        onOpenChange(next);
      }}
    >
      <DialogContent
        title={series === null ? t('ref.series.create') : t('ref.series.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const close = () => {
              onOpenChange(false);
            };
            if (series === null) {
              create.mutate(
                { code: null, nameFa: nameFa.trim(), pattern: pattern.trim(), resetPolicy },
                { onSuccess: close },
              );
              return;
            }
            update.mutate(
              {
                id: series.id,
                rowVersion: series.rowVersion,
                body: { nameFa: nameFa.trim(), pattern: pattern.trim(), changeReason: changeReason.trim() },
              },
              { onSuccess: close },
            );
          }}
        >
          <CodeField id="ref-series-code" value={code} creating={series === null} />
          <FormField id="ref-series-name" label={t('ref.series.name')} required>
            <Input
              id="ref-series-name"
              value={nameFa}
              onChange={(e) => {
                setNameFa(e.target.value);
              }}
            />
          </FormField>
          <FormField
            id="ref-series-pattern"
            label={t('ref.series.pattern')}
            required
            hint={t('ref.series.patternHint')}
          >
            <Input
              id="ref-series-pattern"
              dir="ltr"
              className="font-mono"
              value={pattern}
              onChange={(e) => {
                setPattern(e.target.value);
              }}
            />
          </FormField>
          {series === null && (
            <SelectField
              id="ref-series-reset"
              label={t('ref.series.resetPolicy')}
              value={resetPolicy}
              options={policyOptions}
              onChange={setResetPolicy}
            />
          )}
          {series !== null && (
            <ReasonField id="ref-series-reason" value={changeReason} onChange={setChangeReason} required />
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
