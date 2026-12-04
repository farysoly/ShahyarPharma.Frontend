import { problemMessage } from '@shahyar/api';
import { StatusBadge } from '@shahyar/gmp';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Alert, Badge, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useFgLot } from '../../api';

export function FgLotDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useFgLot(id);
  const data = detail.data;
  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        title={data === undefined ? t('finishedGoods.lots.title') : data.number}
        closeLabel={t('app.close')}
      >
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <dl className="grid gap-2 text-sm">
            <div className="flex gap-2">
              <dt>{t('finishedGoods.lots.number')}</dt>
              <dd dir="ltr" className="font-mono">
                {data.number}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt>{t('finishedGoods.lots.batch')}</dt>
              <dd dir="ltr" className="font-mono">
                {data.batchNumber ?? formatInteger(data.plannedBatchId)}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt>{t('finishedGoods.lots.product')}</dt>
              <dd dir="ltr" className="font-mono">
                {formatInteger(data.productId)}
              </dd>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <dt>{t('finishedGoods.lots.mfgDate')}</dt>
              <dd>
                {data.mfgDate === null || data.mfgDate === '' ? (
                  <Badge variant="warning">{t('finishedGoods.lots.mfgMissing')}</Badge>
                ) : (
                  formatJalaliDate(data.mfgDate)
                )}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt>{t('finishedGoods.lots.expiryDate')}</dt>
              <dd>{formatJalaliDate(data.expiryDate)}</dd>
            </div>
            <div className="flex gap-2">
              <dt>{t('finishedGoods.lots.qty')}</dt>
              <dd dir="ltr" className="font-mono">
                {formatDecimal(data.qty)}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt>{t('finishedGoods.lots.location')}</dt>
              <dd dir="ltr" className="font-mono">
                {data.locationCode ?? ''}
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <dt>{t('finishedGoods.lots.status')}</dt>
              <dd>
                <StatusBadge isActive label={data.statusCode} />
              </dd>
            </div>
          </dl>
        )}
      </SheetContent>
    </Dialog>
  );
}
