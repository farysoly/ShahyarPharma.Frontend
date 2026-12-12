import { isApiError, problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyValue } from '../../../../shared/detail';
import { useCodeLabel } from '../../../../shared/labels';
import { useUnitName } from '../../../../shared/pickers';
import { formatQtyWithUnit, qtySubtract } from '../../../../shared/qty';
import { useIsCurrentUser } from '../../../app-shell';
import { useRejectDispenseRecord, useVerifyDispenseRecord, type DispenseRecordView } from '../../api';
import { toSignatureRequest } from '../../signature';

export function VerifyDispenseDialog({
  open,
  onOpenChange,
  record,
  readOnly = false,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly record: DispenseRecordView;
  readonly readOnly?: boolean;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const { nameById } = useUnitName();
  const isRecorder = useIsCurrentUser(record.audit.createdBy?.id);
  const unitName = nameById(record.unitId);
  const verify = useVerifyDispenseRecord();
  const reject = useRejectDispenseRecord();
  const [signOpen, setSignOpen] = useState(false);
  const [reason, setReason] = useState('');
  const sameUser =
    verify.isError &&
    isApiError(verify.error) &&
    verify.error.code === 'inventory.dispense.same_user_verifier';
  const integrity = record.integrity;
  const close = (next: boolean) => {
    if (!next) setSignOpen(false);
    onOpenChange(next);
  };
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
    <>
      <Dialog open={open} onOpenChange={close}>
        <DialogContent title={t('inventory.dispense.verify')} closeLabel={t('app.close')}>
          {!readOnly && isRecorder ? (
            <Alert variant="warning">{t('inventory.dispense.secondPersonHint')}</Alert>
          ) : null}
          {sameUser && <Alert variant="destructive">{t('inventory.dispense.sameUser')}</Alert>}
          {verify.isError && !sameUser && <Alert variant="destructive">{problemMessage(verify.error)}</Alert>}
          {reject.isError && <Alert variant="destructive">{problemMessage(reject.error)}</Alert>}
          {readOnly ? null : <ReasonField id="dispense-reject-reason" value={reason} onChange={setReason} />}
          <dl className="grid gap-2 text-sm">
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt>{t('inventory.allocation.requiredQty')}</dt>
              <dd>{formatQtyWithUnit(record.targetQty, unitName)}</dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt>{t('inventory.dispense.remaining')}</dt>
              <dd>{formatQtyWithUnit(qtySubtract(record.targetQty, record.net), unitName)}</dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt>{t('inventory.dispense.tare')}</dt>
              <dd>{formatQtyWithUnit(record.tare, unitName)}</dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt>{t('inventory.dispense.gross')}</dt>
              <dd>{formatQtyWithUnit(record.gross, unitName)}</dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt>{t('inventory.dispense.net')}</dt>
              <dd>{formatQtyWithUnit(record.net, unitName)}</dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-2">
              <dt>{t('inventory.dispense.perform')}</dt>
              <dd>{record.audit.createdBy?.name ?? <EmptyValue />}</dd>
            </div>
          </dl>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                close(false);
              }}
            >
              {t('app.cancel')}
            </Button>
            {readOnly ? null : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  disabled={reject.isPending || reason.trim().length < 5}
                  onClick={() => {
                    void reject
                      .mutateAsync({ id: record.id, rowVersion: record.rowVersion, reason: reason.trim() })
                      .then(() => {
                        close(false);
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
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
      {integrity !== null && !readOnly ? (
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="VERIFY"
          meaningTitle={label('signMeaning', 'VERIFY')}
          integrity={integrity}
          onSign={onSign}
          onRecordChanged={() => undefined}
        />
      ) : null}
    </>
  );
}
