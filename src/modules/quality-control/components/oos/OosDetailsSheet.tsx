import { problemMessage } from '@shahyar/api';
import { formatInteger } from '@shahyar/lib';
import { Alert, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { useOos } from '../../api';
import { OosRef } from './OosRef';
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
          <div className="grid gap-5">
            <DetailSection title={t('detail.identity')}>
              <DetailProperty label={t('qc.oos.lot')}>
                <OosRef oos={data} asLink />
              </DetailProperty>
              <DetailProperty label={t('qc.oos.testResult')}>
                <span dir="ltr" className="font-mono">
                  {formatInteger(data.testResultId)}
                </span>
              </DetailProperty>
              <DetailProperty label={t('qc.oos.status')}>
                <span dir="ltr" className="font-mono">
                  {data.statusCode}
                </span>
              </DetailProperty>
              <DetailProperty label={t('qc.oos.description')} empty={data.description === ''} wide>
                {data.description === '' ? <EmptyValue /> : data.description}
              </DetailProperty>
            </DetailSection>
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
