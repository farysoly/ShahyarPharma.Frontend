import { problemMessage } from '@shahyar/api';
import { DecimalField, FormField } from '@shahyar/form-fields';
import { formatDecimal, toLatinDigits } from '@shahyar/lib';
import { Alert, Button, Spinner, Textarea } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CHANGE_REASON_MIN_LENGTH, ChangeReasonField } from '../../../shared/form';
import { PageHeader, SectionCard } from '../../../shared/ui';
import { useDispenseSettings, useUpdateDispenseSettings, type DispenseSettingsView } from '../api';

function displayNote(note: string | null | undefined): string {
  const value = note?.trim() ?? '';
  if (value === '') return '';
  if (/farzad|فرزاد/i.test(value)) return '';
  return value;
}

function DispenseSettingsForm({ data }: { readonly data: DispenseSettingsView }) {
  const { t } = useTranslation();
  const update = useUpdateDispenseSettings();
  const [pct, setPct] = useState(
    data.weightTolerancePct === null || data.weightTolerancePct === ''
      ? ''
      : toLatinDigits(formatDecimal(data.weightTolerancePct)),
  );
  const [note, setNote] = useState(displayNote(data.note));
  const [changeReason, setChangeReason] = useState('');
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const reasonReady = changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH;
  return (
    <div className="grid gap-4">
      {data.weightTolerancePct === null && (
        <Alert variant="warning">{t('inventory.dispenseSettings.unset')}</Alert>
      )}
      {data.weightTolerancePct !== null && (
        <p className="text-sm text-muted-foreground">
          {t('inventory.dispenseSettings.current', { value: formatDecimal(data.weightTolerancePct) })}
        </p>
      )}
      {update.isError && <Alert variant="destructive">{problemMessage(update.error)}</Alert>}
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setAttemptedSubmit(true);
          if (!reasonReady) return;
          update.mutate({
            rowVersion: data.rowVersion,
            body: {
              weightTolerancePct: pct.trim(),
              note: note.trim() === '' ? null : note.trim(),
              changeReason: changeReason.trim(),
            },
          });
        }}
      >
        <DecimalField
          id="inv-tol-pct"
          label={t('inventory.dispenseSettings.pct')}
          kind="percent"
          required
          value={pct}
          onChange={setPct}
        />
        <FormField id="inv-tol-note" label={t('inventory.dispenseSettings.note')}>
          <Textarea
            id="inv-tol-note"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
            }}
          />
        </FormField>
        <ChangeReasonField
          id="inv-tol-reason"
          value={changeReason}
          onChange={setChangeReason}
          required
          submitted={attemptedSubmit}
        />
        <Button type="submit" disabled={update.isPending || !reasonReady}>
          {t('app.save')}
        </Button>
      </form>
    </div>
  );
}

export function DispenseSettingsPage() {
  const { t } = useTranslation();
  const settings = useDispenseSettings();
  const data = settings.data;
  return (
    <div className="grid max-w-2xl gap-4">
      <PageHeader
        title={t('inventory.dispenseSettings.title')}
        description={t('inventory.dispenseSettings.intro')}
      />
      {settings.isPending && <Spinner label={t('app.loading')} />}
      {settings.isError && <Alert variant="destructive">{problemMessage(settings.error)}</Alert>}
      {data !== undefined && (
        <SectionCard>
          <DispenseSettingsForm key={data.rowVersion} data={data} />
        </SectionCard>
      )}
    </div>
  );
}
