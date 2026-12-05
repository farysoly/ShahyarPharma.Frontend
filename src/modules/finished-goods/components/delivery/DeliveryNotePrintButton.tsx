import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { usePrintDeliveryNote } from '../../api';
import { FINISHED_GOODS_PERMISSIONS } from '../../permissions';

export function DeliveryNotePrintButton({ deliveryNoteId }: { readonly deliveryNoteId: number }) {
  const { t } = useTranslation();
  const print = usePrintDeliveryNote();
  return (
    <div className="grid gap-2">
      {print.isError && <Alert variant="destructive">{problemMessage(print.error)}</Alert>}
      <Can permission={FINISHED_GOODS_PERMISSIONS.exitView}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={print.isPending}
          onClick={() => {
            print.mutate(deliveryNoteId);
          }}
        >
          {t('fg.delivery.print')}
        </Button>
      </Can>
    </div>
  );
}
