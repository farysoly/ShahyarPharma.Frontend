import { problemMessage } from '@shahyar/api';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField } from '../../../../shared/form';
import { useSetLocationActive, type LocationView } from '../../api';

export function LocationActiveDialog({
  location,
  onOpenChange,
}: {
  readonly location: LocationView | null;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const mutate = useSetLocationActive();
  const [reason, setReason] = useState('');
  const activating = location !== null && !location.isActive;
  return (
    <Dialog
      open={location !== null}
      onOpenChange={(open) => {
        if (!open) setReason('');
        onOpenChange(open);
      }}
    >
      <DialogContent
        title={activating ? t('inventory.locations.activate') : t('inventory.locations.deactivate')}
        closeLabel={t('app.close')}
      >
        {mutate.isError && <Alert variant="destructive">{problemMessage(mutate.error)}</Alert>}
        <ChangeReasonField id="loc-active-reason" value={reason} onChange={setReason} />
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
            disabled={mutate.isPending || reason.trim() === '' || location === null}
            onClick={() => {
              if (location === null) return;
              mutate.mutate(
                {
                  id: location.id,
                  rowVersion: location.rowVersion,
                  body: { isActive: activating, changeReason: reason.trim() },
                },
                {
                  onSuccess: () => {
                    setReason('');
                    onOpenChange(false);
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
