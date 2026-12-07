import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DecimalField, ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useUpdateYieldSettings, useYieldSettings, type YieldSettingsView } from '../api';

function YieldSettingsForm({ data }: { readonly data: YieldSettingsView }) {
  const { t } = useTranslation();
  const update = useUpdateYieldSettings();
  const [pct, setPct] = useState(data.warningLimitPct ?? '');
  const [changeReason, setChangeReason] = useState('');
  return (
    <>
      {data.isPlaceholder && <Alert variant="warning">{t('production.yieldSettings.placeholder')}</Alert>}
      {data.warningLimitPct !== null && (
        <p className="text-sm">{t('production.yieldSettings.current', { value: data.warningLimitPct })}</p>
      )}
      {update.isError && <Alert variant="destructive">{problemMessage(update.error)}</Alert>}
      <form
        className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          update.mutate({
            rowVersion: data.rowVersion,
            body: { warningLimitPct: pct.trim(), changeReason: changeReason.trim() },
          });
        }}
      >
        <DecimalField
          id="prd-yield-pct"
          label={t('production.yieldSettings.pct')}
          kind="percent"
          required
          value={pct}
          onChange={setPct}
        />
        <ReasonField id="prd-yield-reason" value={changeReason} onChange={setChangeReason} required />
        <div>
          <Button type="submit" disabled={update.isPending || changeReason.trim().length < 5}>
            {t('app.save')}
          </Button>
        </div>
      </form>
    </>
  );
}

export function YieldSettingsPage() {
  const { t } = useTranslation();
  const settings = useYieldSettings();
  const data = settings.data;
  return (
    <ProvenanceProvider>
      <div className="grid max-w-xl gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('production.yieldSettings.title')}</h1>
          <ProvenanceToggle />
        </div>
        <p className="text-sm text-muted-foreground">{t('production.yieldSettings.intro')}</p>
        {settings.isPending && <Spinner label={t('app.loading')} />}
        {settings.isError && <Alert variant="destructive">{problemMessage(settings.error)}</Alert>}
        {data !== undefined && <YieldSettingsForm key={data.rowVersion} data={data} />}
      </div>
    </ProvenanceProvider>
  );
}
