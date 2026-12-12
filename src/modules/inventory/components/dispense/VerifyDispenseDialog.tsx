import { isApiError, problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { formatDecimal } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyValue } from '../../../../shared/detail';
import { useCodeLabel } from '../../../../shared/labels';
import { useRejectDispenseRecord, useVerifyDispenseRecord, type DispenseRecordView } from '../../api';
import { toSignatureRequest } from '../../signature';

export function VerifyDispenseDialog({
  open,
  onOpenChange,
  record,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly record: DispenseRecordView;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const verify = useVerifyDispenseRecord();
  const reject = useRejectDispenseRecord();
  const [signOpen, setSignOpen] = useState(false);
  const [reason, setReason] = useState('');
  const sameUser =
    verify.isError &&
    isApiError(verify.error) &&
    verify.error.code === 'inventory.dispense.same_user_verifier';
  const integrity = record.integrity;
  const onSign = async (signature: SignaturePayload) => {
    const explanation = (signature.reason ?? '').trim();
    await verify.mutateAsync({
      id: record.id,
      rowVersion: record.rowVersion,
      body: {
        signature: toSignatureRequest({
          ...signature,
          reason: explanation === '' ? reason.trim() : explanation,
        }),
      },
    });
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('inventory.dispense.verify')} closeLabel={t('app.close')}>
        <Alert variant="warning">{t('inventory.dispense.secondPersonHint')}</Alert>
        {sameUser && <Alert variant="destructive">{t('inventory.dispense.sameUser')}</Alert>}
        {verify.isError && !sameUser && <Alert variant="destructive">{problemMessage(verify.error)}</Alert>}
        {reject.isError && <Alert variant="destructive">{problemMessage(reject.error)}</Alert>}
        <ReasonField id="dispense-reject-reason" value={reason} onChange={setReason} />
        <dl className="grid gap-2 text-sm">
          <div className="grid grid-cols-[8rem_1fr] gap-2">
            <dt>{t('inventory.dispense.tare')}</dt>
            <dd>{formatDecimal(record.tare)}</dd>
          </div>
          <div className="grid grid-cols-[8rem_1fr] gap-2">
            <dt>{t('inventory.dispense.gross')}</dt>
            <dd>{formatDecimal(record.gross)}</dd>
          </div>
          <div className="grid grid-cols-[8rem_1fr] gap-2">
            <dt>{t('inventory.dispense.net')}</dt>
            <dd>{formatDecimal(record.net)}</dd>
          </div>
          <div className="grid grid-cols-[8rem_1fr] gap-2">
            <dt>{t('inventory.dispense.perform')}</dt>
            <dd>{record.audit.createdBy?.name ? record.audit.createdBy.name : <EmptyValue />}</dd>
          </div>
        </dl>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('app.cancel')}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={reject.isPending || reason.trim().length < 5}
            onClick={() => {
              void reject
                .mutateAsync({ id: record.id, rowVersion: record.rowVersion, reason: reason.trim() })
                .then(() => {
                  onOpenChange(false);
                });
            }}
          >
            {t('inventory.dispense.reject')}
          </Button>
          <Button
            type="button"
            disabled={verify.isPending || integrity === null}
            onClick={() => {
              setSignOpen(true);
            }}
          >
            {t('inventory.dispense.verify')}
          </Button>
        </div>
        {integrity !== null && (
          <SignatureDialog
            open={signOpen}
            onOpenChange={setSignOpen}
            meaningCode="VERIFY"
            meaningTitle={label('signMeaning', 'VERIFY')}
            integrity={integrity}
            onSign={onSign}
            onRecordChanged={() => undefined}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
