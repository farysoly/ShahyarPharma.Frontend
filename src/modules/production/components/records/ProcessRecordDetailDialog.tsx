import { problemMessage } from '@shahyar/api';
import { formatDecimal, formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Dialog, DialogContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useProcessRecord } from '../../api';

export function ProcessRecordDetailDialog({
  open,
  onOpenChange,
  recordId,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly recordId: number | null;
}) {
  const { t } = useTranslation();
  const detail = useProcessRecord(recordId);
  const data = detail.data;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('production.records.detail')} closeLabel={t('app.close')}>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <dl className="grid gap-2 text-sm">
            <div className="grid grid-cols-[9rem_1fr] gap-2">
              <dt>{t('production.records.step')}</dt>
              <dd>
                {formatInteger(data.stepNo)} — {data.stepName}
              </dd>
            </div>
            <div className="grid grid-cols-[9rem_1fr] gap-2">
              <dt>{t('production.records.operator')}</dt>
              <dd dir="ltr" className="font-mono">
                {formatInteger(data.operatorId)}
              </dd>
            </div>
            <div className="grid grid-cols-[9rem_1fr] gap-2">
              <dt>{t('production.records.checkedBy')}</dt>
              <dd>{data.checkedById === null ? '—' : formatInteger(data.checkedById)}</dd>
            </div>
            <div className="grid grid-cols-[9rem_1fr] gap-2">
              <dt>{t('production.batches.startedAt')}</dt>
              <dd>{formatJalaliDateTime(data.startedAtUtc)}</dd>
            </div>
            <ul className="grid gap-1">
              {data.readings.map((reading) => (
                <li key={reading.id}>
                  <span dir="ltr" className="font-mono">
                    {reading.parameterCode}
                  </span>{' '}
                  {formatDecimal(reading.value)}
                </li>
              ))}
            </ul>
          </dl>
        )}
      </DialogContent>
    </Dialog>
  );
}
