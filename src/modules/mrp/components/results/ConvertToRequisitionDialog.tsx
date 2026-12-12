import { problemMessage } from '@shahyar/api';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { useCreateRequisitionFromMrp } from '../../../purchasing';

export function ConvertToRequisitionDialog({
  open,
  onOpenChange,
  runId,
  enabled,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly runId: number;
  readonly enabled: boolean;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateRequisitionFromMrp();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('mrp.toPr.button')} closeLabel={t('app.close')}>
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <p>{t('mrp.toPr.confirmAll')}</p>
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('app.cancel')}
          </Button>
          <Button
            disabled={create.isPending || !enabled}
            onClick={() => {
              if (!enabled) return;
              create.mutate(
                { runId, body: { resultIds: [] } },
                {
                  onSuccess: (id) => {
                    onOpenChange(false);
                    void navigate({
                      to: '/purchasing/requisitions',
                      search: { id },
                    } as never);
                  },
                },
              );
            }}
          >
            {t('mrp.toPr.button')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
