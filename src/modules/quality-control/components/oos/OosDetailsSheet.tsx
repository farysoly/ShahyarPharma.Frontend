import { problemMessage } from '@shahyar/api';
import { formatInteger } from '@shahyar/lib';
import { Alert, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useOos } from '../../api';
import { OosStatusActions } from './OosStatusActions';

export function OosDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useOos(id);
  const data = detail.data;
  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        title={data === undefined ? t('qc.oos.details') : data.number}
        closeLabel={t('app.close')}
      >
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <div className="grid gap-4 text-sm">
            <p>
              {t('qc.oos.lot')}:{' '}
              <span dir="ltr" className="font-mono">
                {data.lotNumber ?? formatInteger(data.lotId)}
              </span>
            </p>
            <p>
              {t('qc.oos.testResult')}:{' '}
              <span dir="ltr" className="font-mono">
                {formatInteger(data.testResultId)}
              </span>
            </p>
            <p>{data.description}</p>
            <p>
              {t('qc.oos.status')}:{' '}
              <span dir="ltr" className="font-mono">
                {data.statusCode}
              </span>
            </p>
            <OosStatusActions
              oos={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
