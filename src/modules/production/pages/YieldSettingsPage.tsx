import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DecimalField } from '@shahyar/form-fields';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { SYSTEM_AUDIT_REASON } from '../../../shared/form';
import { PageHeader, SectionCard } from '../../../shared/ui';
import { useUpdateYieldSettings, useYieldSettings, type YieldSettingsView } from '../api';

function YieldSettingsForm({ data }: { readonly data: YieldSettingsView }) {
  const { t } = useTranslation();
  const update = useUpdateYieldSettings();
  const [pct, setPct] = useState(data.warningLimitPct ?? '');
  return (
    <div className="grid gap-4">
      {data.isPlaceholder && <Alert variant="warning">{t('production.yieldSettings.placeholder')}</Alert>}
      {data.warningLimitPct !== null && (
        <p className="text-sm text-muted-foreground">
          {t('production.yieldSettings.current', { value: data.warningLimitPct })}
        </p>
      )}
      {update.isError && <Alert variant="destructive">{problemMessage(update.error)}</Alert>}
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          update.mutate({
            rowVersion: data.rowVersion,
            body: { warningLimitPct: pct.trim(), changeReason: SYSTEM_AUDIT_REASON },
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
        <div>
          <Button type="submit" disabled={update.isPending}>
            {t('app.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function YieldSettingsPage() {
  const { t } = useTranslation();
  const settings = useYieldSettings();
  const data = settings.data;
  return (
    <ProvenanceProvider>
      <div className="grid max-w-2xl gap-4">
        <PageHeader
          title={t('production.yieldSettings.title')}
          description={t('production.yieldSettings.intro')}
          actions={<ProvenanceToggle />}
        />
        {settings.isPending && <Spinner label={t('app.loading')} />}
        {settings.isError && <Alert variant="destructive">{problemMessage(settings.error)}</Alert>}
        {data !== undefined && (
          <SectionCard>
            <YieldSettingsForm key={data.rowVersion} data={data} />
          </SectionCard>
        )}
      </div>
    </ProvenanceProvider>
  );
}
