import { problemMessage } from '@shahyar/api';
import { collectFieldErrors, DecimalField, JalaliDateField, ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { decimalProblem, normalizeDecimalInput } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { useCreateQcDecision } from '../../api';
import { emptyToNull } from '../../formText';
import { toSignatureRequest } from '../../signature';

function fieldError(map: Readonly<Record<string, string>>, names: readonly string[]): string | undefined {
  const wanted = new Set(names.map((name) => name.toLowerCase()));
  for (const [key, text] of Object.entries(map)) {
    if (text === '') continue;
    const last =
      key
        .split('.')
        .pop()
        ?.replace(/\[\d+\]/g, '') ?? key;
    if (wanted.has(key.toLowerCase()) || wanted.has(last.toLowerCase())) return text;
  }
  return undefined;
}

export function QcDecisionDialog({
  open,
  onOpenChange,
  lotId,
  lotRowVersion,
  integrity,
  decision,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly lotId: number;
  readonly lotRowVersion: string;
  readonly integrity: { readonly version: number; readonly hash: string } | null;
  readonly decision: string;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const create = useCreateQcDecision();
  const [assay, setAssay] = useState('');
  const [retestDate, setRetestDate] = useState('');
  const [reason, setReason] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const isReject = decision === 'REJECT';
  const title = isReject ? t('qc.decision.reject') : t('qc.decision.release');
  const meaning = isReject ? 'REJECT' : 'RELEASE';
  const snapshot = integrity ?? { version: 0, hash: '' };
  const errors = create.isError ? collectFieldErrors(create.error) : {};
  const assayError = fieldError(errors, ['assay']);
  const retestError = fieldError(errors, ['retestDate']);
  const showGeneralError = create.isError && assayError === undefined && retestError === undefined;
  const onSign = async (signature: SignaturePayload) => {
    const assayValue = emptyToNull(normalizeDecimalInput(assay));
    try {
      await create.mutateAsync({
        lotRowVersion,
        body: {
          lotId,
          refType: null,
          refId: null,
          decision,
          assay: assayValue,
          retestDate: emptyToNull(retestDate),
          reason: emptyToNull(reason),
          signature: toSignatureRequest(signature),
          stage: null,
          retentionQty: null,
          retentionUnitId: null,
        },
      });
    } catch (error) {
      const mapped = collectFieldErrors(error);
      if (fieldError(mapped, ['assay']) !== undefined || fieldError(mapped, ['retestDate']) !== undefined) {
        setSignOpen(false);
        return;
      }
      throw error;
    }
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} closeLabel={t('app.close')}>
        {showGeneralError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <DecimalField
          id="qc-assay"
          label={t('qc.decision.assay')}
          kind="quantity"
          value={assay}
          onChange={setAssay}
          error={assayError}
        />
        <JalaliDateField
          id="qc-retest"
          label={t('qc.decision.retestDate')}
          value={retestDate}
          onChange={setRetestDate}
          error={retestError}
        />
        <ReasonField
          id="qc-reason"
          label={t('qc.decision.reason')}
          required={isReject}
          value={reason}
          onChange={setReason}
        />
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
            disabled={create.isPending || (isReject && reason.trim() === '')}
            onClick={() => {
              create.reset();
              const next = normalizeDecimalInput(assay);
              setAssay(next);
              if (next !== '' && decimalProblem(next, 'quantity') !== null) return;
              setSignOpen(true);
            }}
          >
            {title}
          </Button>
        </div>
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode={meaning}
          meaningTitle={label('signMeaning', meaning)}
          integrity={snapshot}
          onSign={onSign}
          onRecordChanged={() => undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
