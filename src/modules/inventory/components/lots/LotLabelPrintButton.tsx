import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useLotLabel } from '../../api';
import { INVENTORY_PERMISSIONS } from '../../permissions';

export function LotLabelPrintButton({ lotId }: { readonly lotId: number }) {
  const { t } = useTranslation();
  const print = useLotLabel();
  return (
    <div className="grid gap-2">
      {print.isError && <Alert variant="destructive">{problemMessage(print.error)}</Alert>}
      <Can permission={INVENTORY_PERMISSIONS.lotView}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={print.isPending}
          onClick={() => {
            print.mutate({ id: lotId });
          }}
        >
          {t('inventory.lot.printLabel')}
        </Button>
      </Can>
    </div>
  );
}
