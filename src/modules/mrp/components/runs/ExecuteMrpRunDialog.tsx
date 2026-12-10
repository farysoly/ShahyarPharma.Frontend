import { IntegerField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useExecuteMrpRun } from '../../api';
import { explosionReasonText } from '../../explosionReasonText';
import { optionalInteger } from '../../optionalInteger';

export function ExecuteMrpRunDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const execute = useExecuteMrpRun();
  const [horizon, setHorizon] = useState('');
  const horizonMonths = optionalInteger(horizon);
  const horizonInvalid = horizon.trim() !== '' && horizonMonths === null;
  const onSubmit = () => {
    if (horizonInvalid) return;
    execute.mutate(
      { mpsVersionId: null, horizonMonths },
      {
        onSuccess: (id) => {
          onOpenChange(false);
          setHorizon('');
          void navigate({ to: '/mrp/runs/$runId', params: { runId: String(id) } } as never);
        },
      },
    );
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setHorizon('');
        onOpenChange(next);
      }}
    >
      <DialogContent title={t('mrp.runs.execute')} closeLabel={t('app.close')}>
        {execute.isError && <Alert variant="destructive">{explosionReasonText(execute.error)}</Alert>}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          <p className="text-sm text-muted-foreground">{t('mrp.runs.useCurrentMps')}</p>
          <IntegerField
            id="mrp-horizon"
            label={t('mrp.runs.horizon')}
            value={horizon}
            onChange={setHorizon}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {t('app.cancel')}
            </Button>
            <Button type="submit" disabled={execute.isPending || horizonInvalid}>
              {t('mrp.runs.execute')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
