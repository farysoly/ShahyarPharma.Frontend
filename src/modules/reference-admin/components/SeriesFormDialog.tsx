import { problemMessage } from '@shahyar/api';
import { FormField, ReasonField, SelectField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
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
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const close = () => {
              onOpenChange(false);
            };
            if (series === null) {
              create.mutate(
                { code: code.trim(), nameFa: nameFa.trim(), pattern: pattern.trim(), resetPolicy },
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
          <FormField id="ref-series-code" label={t('ref.series.code')} required>
            <Input
              id="ref-series-code"
              dir="ltr"
              className="font-mono"
              disabled={series !== null}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
              }}
            />
          </FormField>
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
