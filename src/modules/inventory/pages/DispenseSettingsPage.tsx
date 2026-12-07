import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DecimalField, FormField, ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Spinner, Textarea } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDispenseSettings, useUpdateDispenseSettings, type DispenseSettingsView } from '../api';

function DispenseSettingsForm({ data }: { readonly data: DispenseSettingsView }) {
  const { t } = useTranslation();
  const update = useUpdateDispenseSettings();
  const [pct, setPct] = useState(data.weightTolerancePct ?? '');
  const [note, setNote] = useState(data.note ?? '');
  const [changeReason, setChangeReason] = useState('');
  return (
    <>
      {data.isPlaceholder && <Alert variant="warning">{t('inventory.dispenseSettings.placeholder')}</Alert>}
      {data.weightTolerancePct !== null && (
        <p className="text-sm">
          {t('inventory.dispenseSettings.current', { value: data.weightTolerancePct })}
        </p>
      )}
      {update.isError && <Alert variant="destructive">{problemMessage(update.error)}</Alert>}
      <form
        className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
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
        <ReasonField id="inv-tol-reason" value={changeReason} onChange={setChangeReason} required />
        <div>
          <Button type="submit" disabled={update.isPending || changeReason.trim().length < 5}>
            {t('app.save')}
          </Button>
        </div>
      </form>
    </>
  );
}

export function DispenseSettingsPage() {
  const { t } = useTranslation();
  const settings = useDispenseSettings();
  const data = settings.data;
  return (
    <ProvenanceProvider>
      <div className="grid max-w-xl gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('inventory.dispenseSettings.title')}</h1>
          <ProvenanceToggle />
        </div>
        <p className="text-sm text-muted-foreground">{t('inventory.dispenseSettings.intro')}</p>
        {settings.isPending && <Spinner label={t('app.loading')} />}
        {settings.isError && <Alert variant="destructive">{problemMessage(settings.error)}</Alert>}
        {data !== undefined && <DispenseSettingsForm key={data.rowVersion} data={data} />}
      </div>
    </ProvenanceProvider>
  );
}
