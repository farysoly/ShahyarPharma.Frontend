import { problemMessage } from '@shahyar/api';
import { DecimalField } from '@shahyar/form-fields';
import { formatDecimal, toLatinDigits } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CHANGE_REASON_MIN_LENGTH, ChangeReasonField } from '../../../shared/form';
import { PageHeader, SectionCard } from '../../../shared/ui';
import { useUpdateYieldSettings, useYieldSettings, type YieldSettingsView } from '../api';

function YieldSettingsForm({ data }: { readonly data: YieldSettingsView }) {
  const { t } = useTranslation();
  const update = useUpdateYieldSettings();
  const [pct, setPct] = useState(
    data.warningLimitPct === null || data.warningLimitPct === ''
      ? ''
      : toLatinDigits(formatDecimal(data.warningLimitPct)),
  );
  const [changeReason, setChangeReason] = useState('');
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const reasonReady = changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH;
  return (
    <div className="grid gap-4">
      {data.warningLimitPct === null && (
        <Alert variant="warning">{t('production.yieldSettings.unset')}</Alert>
      )}
      {data.warningLimitPct !== null && (
        <p className="text-sm text-muted-foreground">
          {t('production.yieldSettings.current', { value: formatDecimal(data.warningLimitPct) })}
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
        <ChangeReasonField
          id="prd-yield-reason"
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

export function YieldSettingsPage() {
  const { t } = useTranslation();
  const settings = useYieldSettings();
  const data = settings.data;
  return (
    <div className="grid max-w-2xl gap-4">
      <PageHeader
        title={t('production.yieldSettings.title')}
        description={t('production.yieldSettings.intro')}
      />
      {settings.isPending && <Spinner label={t('app.loading')} />}
      {settings.isError && <Alert variant="destructive">{problemMessage(settings.error)}</Alert>}
      {data !== undefined && (
        <SectionCard>
          <YieldSettingsForm key={data.rowVersion} data={data} />
        </SectionCard>
      )}
    </div>
  );
}
