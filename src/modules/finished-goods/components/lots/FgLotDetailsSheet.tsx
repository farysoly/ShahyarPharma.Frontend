import { problemMessage } from '@shahyar/api';
import { StatusBadge } from '@shahyar/gmp';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Alert, Badge, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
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
          <DetailSection title={t('detail.identity')}>
            <DetailProperty label={t('finishedGoods.lots.number')}>
              <span dir="ltr" className="font-mono">
                {data.number}
              </span>
            </DetailProperty>
            <DetailProperty label={t('finishedGoods.lots.batch')}>
              <span dir="ltr" className="font-mono">
                {data.batchNumber ?? formatInteger(data.plannedBatchId)}
              </span>
            </DetailProperty>
            <DetailProperty label={t('finishedGoods.lots.product')}>
              <span dir="ltr" className="font-mono">
                {formatInteger(data.productId)}
              </span>
            </DetailProperty>
            <DetailProperty
              label={t('finishedGoods.lots.mfgDate')}
              empty={data.mfgDate === null || data.mfgDate === ''}
            >
              {data.mfgDate === null || data.mfgDate === '' ? (
                <Badge variant="warning">{t('finishedGoods.lots.mfgMissing')}</Badge>
              ) : (
                formatJalaliDate(data.mfgDate)
              )}
            </DetailProperty>
            <DetailProperty label={t('finishedGoods.lots.expiryDate')}>
              {formatJalaliDate(data.expiryDate)}
            </DetailProperty>
            <DetailProperty label={t('finishedGoods.lots.qty')}>
              <span dir="ltr" className="font-mono">
                {formatDecimal(data.qty)}
              </span>
            </DetailProperty>
            <DetailProperty
              label={t('finishedGoods.lots.location')}
              empty={data.locationCode === null || data.locationCode === ''}
            >
              {data.locationCode === null || data.locationCode === '' ? (
                <EmptyValue />
              ) : (
                <span dir="ltr" className="font-mono">
                  {data.locationCode}
                </span>
              )}
            </DetailProperty>
            <DetailProperty label={t('finishedGoods.lots.status')}>
              <StatusBadge isActive label={data.statusCode} />
            </DetailProperty>
          </DetailSection>
        )}
      </SheetContent>
    </Dialog>
  );
}
