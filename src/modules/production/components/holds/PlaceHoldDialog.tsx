import { problemMessage } from '@shahyar/api';
import { FormField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { usePlaceHold, type IntegrityView } from '../../api';
import { emptyToNull } from '../../formText';
import { toSignatureRequest } from '../../signature';

export function PlaceHoldDialog({
  open,
  onOpenChange,
  batchId,
  integrity,
  isStarted,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
  readonly integrity: IntegrityView | null;
  readonly isStarted: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <PlaceHoldDialogInner
          onOpenChange={onOpenChange}
          batchId={batchId}
          integrity={integrity}
          isStarted={isStarted}
        />
      ) : null}
    </Dialog>
  );
}

function PlaceHoldDialogInner({
  onOpenChange,
  batchId,
  integrity,
  isStarted,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
  readonly integrity: IntegrityView | null;
  readonly isStarted: boolean;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const place = usePlaceHold();
  const [reasonCode, setReasonCode] = useState('');
  const [note, setNote] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const run = async (signature: SignaturePayload) => {
    await place.mutateAsync({
      batchId,
      body: {
        reasonCode,
        note: emptyToNull(note),
        signature: toSignatureRequest(signature),
      },
    });
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <>
      <DialogContent title={t('production.holds.place')} closeLabel={t('app.close')}>
        {place.isError && <Alert variant="destructive">{problemMessage(place.error)}</Alert>}
        {isStarted && integrity === null && (
          <Alert variant="destructive">{t('error:workflow.transition.integrity_required')}</Alert>
        )}
        <LookupSelect
          id="prd-hold-reason"
          label={t('production.holds.reason')}
          typeCode="reasons"
          value={reasonCode}
          onChange={setReasonCode}
          required
        />
        <FormField id="prd-hold-note" label={t('production.holds.note')}>
          <Input
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
            }}
          />
        </FormField>
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
            disabled={place.isPending}
          >
            {t('app.cancel')}
          </Button>
          <Button
            disabled={place.isPending || integrity === null || reasonCode.trim() === ''}
            onClick={() => {
              setSignOpen(true);
            }}
          >
            {t('production.holds.place')}
          </Button>
        </div>
      </DialogContent>
      {integrity !== null && (
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="APPROVE"
          meaningTitle={label('signMeaning', 'APPROVE')}
          integrity={integrity}
          onSign={run}
          onRecordChanged={() => undefined}
        />
      )}
    </>
  );
}
