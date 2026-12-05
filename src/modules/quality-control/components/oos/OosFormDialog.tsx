import { isApiError, problemMessage } from '@shahyar/api';
import { Link } from '@tanstack/react-router';
import { FormField } from '@shahyar/form-fields';
import { formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Textarea } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateOos } from '../../api';

export function OosFormDialog({
  open,
  onOpenChange,
  testResultId,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly testResultId: number;
}) {
  const { t } = useTranslation();
  const create = useCreateOos();
  const [description, setDescription] = useState('');
  const seriesMissing =
    create.isError && isApiError(create.error) && create.error.code === 'reference.number_series.not_found';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('qc.oos.create')} closeLabel={t('app.close')}>
        {seriesMissing && (
          <Alert variant="warning">
            {t('qc.oos.seriesMissing')}{' '}
            <Link to="/settings/number-series" className="underline">
              {t('ref.series.openPage')}
            </Link>
          </Alert>
        )}
        {create.isError && !seriesMissing && (
          <Alert variant="destructive">{problemMessage(create.error)}</Alert>
        )}
        <p className="text-sm">
          {t('qc.oos.testResult')}:{' '}
          <span dir="ltr" className="font-mono">
            {formatInteger(testResultId)}
          </span>
        </p>
        <FormField id="oos-desc" label={t('qc.oos.description')} required>
          <Textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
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
            {t('app.cancel')}
          </Button>
          <Button
            type="button"
            disabled={create.isPending || description.trim() === ''}
            onClick={() => {
              create.mutate(
                { testResultId, description: description.trim() },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                    setDescription('');
                  },
                },
              );
            }}
          >
            {t('app.save')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
