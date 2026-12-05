import { problemMessage } from '@shahyar/api';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { usePrintDispensingLabel } from '../../api';

export function DispensingLabelPrintButton({ allocationId }: { readonly allocationId: number }) {
  const { t } = useTranslation();
  const print = usePrintDispensingLabel();
  return (
    <div className="grid gap-1">
      {print.isError && <Alert variant="destructive">{problemMessage(print.error)}</Alert>}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={print.isPending}
        onClick={() => {
          print.mutate(allocationId);
        }}
      >
        {t('inventory.dispense.printLabel')}
      </Button>
    </div>
  );
}
