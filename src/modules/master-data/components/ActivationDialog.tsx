import { problemMessage } from '@shahyar/api';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField } from '../../../shared/form';

export function ActivationDialog({
  open,
  onOpenChange,
  title,
  pending,
  error,
  onConfirm,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly pending: boolean;
  readonly error: unknown;
  readonly onConfirm: (changeReason: string) => void;
}) {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setReason('');
        onOpenChange(next);
      }}
    >
      <DialogContent title={title} closeLabel={t('app.close')}>
        {error !== null && error !== undefined && (
          <Alert variant="destructive">{problemMessage(error)}</Alert>
        )}
        <ChangeReasonField id="md-activation-reason" value={reason} onChange={setReason} />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('app.cancel')}
          </Button>
          <Button
            type="button"
            disabled={pending || reason.trim() === ''}
            onClick={() => {
              onConfirm(reason.trim());
            }}
          >
            {t('app.save')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
