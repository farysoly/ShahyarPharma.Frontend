import { problemMessage } from '@shahyar/api';
import { Alert, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { StatusChip } from '../../../../shared/ui';
import { useTransitionOverlay } from '../../../workflow';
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
  const overlay = useTransitionOverlay();
  const data = detail.data;
  const serverResult = data?.result ?? '';
  const [result, setResult] = useState(serverResult);
  const [syncedResult, setSyncedResult] = useState(serverResult);
  if (syncedResult !== serverResult) {
    setSyncedResult(serverResult);
    setResult(serverResult);
  }
  const blocking = overlay.blocking;
  const refetch = () => {
    void detail.refetch();
  };
  return (
    <>
      <Dialog
        open={id !== null && !blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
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
                <DetailProperty label={t('qc.oos.status')}>
                  <StatusChip code={data.statusCode} />
                </DetailProperty>
                <DetailProperty label={t('qc.oos.description')} empty={data.description === ''} wide>
                  {data.description === '' ? <EmptyValue /> : data.description}
                </DetailProperty>
              </DetailSection>
              <OosStatusActions
                oos={data}
                result={result}
                onResultChange={setResult}
                overlay={overlay}
                parts="buttons"
                onRecordChanged={refetch}
              />
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && (
        <OosStatusActions
          oos={data}
          result={result}
          onResultChange={setResult}
          overlay={overlay}
          parts="dialogs"
          onRecordChanged={refetch}
        />
      )}
    </>
  );
}
