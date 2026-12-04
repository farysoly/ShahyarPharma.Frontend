import { Alert, Button } from '@shahyar/ui';
import { Can } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import { usePrintPurchaseOrder } from '../../api';
import { PURCHASING_PERMISSIONS } from '../../permissions';
import { printProblemMessage } from '../../printProblem';

export function PurchaseOrderPrintButton({ orderId }: { readonly orderId: number }) {
  const { t } = useTranslation();
  const print = usePrintPurchaseOrder();
  return (
    <div className="grid gap-2">
      {print.isError && <Alert variant="destructive">{printProblemMessage(print.error)}</Alert>}
      {print.isSuccess && <Alert variant="warning">{printProblemMessage(print.data)}</Alert>}
      <Can permission={PURCHASING_PERMISSIONS.orderView}>
        <Button
          variant="outline"
          size="sm"
          disabled={print.isPending}
          onClick={() => {
            print.mutate(orderId);
          }}
        >
          {t('purchasing.order.print')}
        </Button>
      </Can>
    </div>
  );
}
