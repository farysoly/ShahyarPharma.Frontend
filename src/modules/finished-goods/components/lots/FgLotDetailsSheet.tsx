import { problemMessage } from '@shahyar/api';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Alert, Badge, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { entityLabel } from '../../../../shared/labels';
import { StatusChip } from '../../../../shared/ui';
import { StatusTimeline, WorkflowPanel } from '../../../workflow';
import { useFgLot } from '../../api';
import { FG_LOT_ENTITY } from '../../permissions';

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
          <>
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
                {entityLabel(data.productName, data.productCode)}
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
              <DetailProperty
                label={t('finishedGoods.lots.expiryDate')}
                empty={data.expiryDate === null || data.expiryDate === ''}
              >
                {data.expiryDate === null || data.expiryDate === '' ? (
                  <EmptyValue />
                ) : (
                  formatJalaliDate(data.expiryDate)
                )}
              </DetailProperty>
              <DetailProperty label={t('finishedGoods.lots.qty')}>
                <span dir="ltr" className="font-mono">
                  {formatDecimal(data.qty)}
                </span>
              </DetailProperty>
              <DetailProperty
                label={t('finishedGoods.lots.qtyOnHand')}
                empty={data.qtyOnHand === null || data.qtyOnHand === ''}
              >
                {data.qtyOnHand === null || data.qtyOnHand === '' ? (
                  <EmptyValue />
                ) : (
                  <span dir="ltr" className="font-mono">
                    {formatDecimal(data.qtyOnHand)}
                  </span>
                )}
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
                <StatusChip code={data.statusCode} />
              </DetailProperty>
            </DetailSection>
            <WorkflowPanel timeline={<StatusTimeline entityType={FG_LOT_ENTITY} entityId={data.id} />} />
          </>
        )}
      </SheetContent>
    </Dialog>
  );
}
