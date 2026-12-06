import { isApiError, problemMessage } from '@shahyar/api';
import { Link } from '@tanstack/react-router';
import { PlannedBatchPicker } from '../../../../shared/pickers';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateMaterialRequestFromBatch } from '../../api';

export function CreateMaterialRequestFromBatchDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateMaterialRequestFromBatch();
  const [batchId, setBatchId] = useState('');
  const seriesMissing =
    create.isError && isApiError(create.error) && create.error.code === 'reference.number_series.not_found';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('inventory.requests.dialogTitle')} closeLabel={t('app.close')}>
        {seriesMissing && (
          <Alert variant="warning">
            {t('inventory.requests.seriesMissing')}{' '}
            <Link to="/settings/number-series" className="underline">
              {t('ref.series.openPage')}
            </Link>
          </Alert>
        )}
        {create.isError && !seriesMissing && (
          <Alert variant="destructive">{problemMessage(create.error)}</Alert>
        )}
        <PlannedBatchPicker
          id="mreq-batch"
          label={t('inventory.requests.batchId')}
          required
          value={batchId}
          onChange={setBatchId}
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
          <Button
            type="button"
            disabled={create.isPending || parseIntegerText(batchId.trim()) === null}
            onClick={() => {
              const id = parseIntegerText(batchId.trim());
              if (id === null) return;
              create.mutate(id, {
                onSuccess: (createdId) => {
                  onOpenChange(false);
                  setBatchId('');
                  void navigate({
                    to: '/inventory/material-requests/$requestId',
                    params: { requestId: String(createdId) },
                  } as never);
                },
              });
            }}
          >
            {t('app.save')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
