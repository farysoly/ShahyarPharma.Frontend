import { problemMessage } from '@shahyar/api';
import { SelectField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useCodeLabel } from '../../../../shared/labels';
import { useCreateProcessRecord, useProcessDefinitions, type IntegrityView } from '../../api';
import { PROCESS_DEFINITIONS_PATH } from '../../paths';
import { toSignatureRequest } from '../../signature';

export function ProcessRecordFormDialog({
  open,
  onOpenChange,
  batchId,
  productId,
  integrity,
  isStarted,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
  readonly productId: number;
  readonly integrity: IntegrityView | null;
  readonly isStarted: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <ProcessRecordFormInner
          onOpenChange={onOpenChange}
          batchId={batchId}
          productId={productId}
          integrity={integrity}
          isStarted={isStarted}
        />
      ) : null}
    </Dialog>
  );
}

function ProcessRecordFormInner({
  onOpenChange,
  batchId,
  productId,
  integrity,
  isStarted,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly batchId: number;
  readonly productId: number;
  readonly integrity: IntegrityView | null;
  readonly isStarted: boolean;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const create = useCreateProcessRecord();
  const defs = useProcessDefinitions({ productId, isActive: true, page: 1, pageSize: 100 });
  const [stepId, setStepId] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const options = (defs.data?.items ?? []).map((s) => ({
    value: toIdValue(s.id),
    label: `${formatInteger(s.stepNo)} — ${s.name}`,
  }));
  const run = async (signature: SignaturePayload) => {
    const id = parseIntegerText(stepId);
    if (id === null) return;
    await create.mutateAsync({
      batchId,
      body: {
        stepId: id,
        startedAtUtc: null,
        endedAtUtc: null,
        signature: toSignatureRequest(signature),
      },
    });
    setSignOpen(false);
    onOpenChange(false);
  };
  return (
    <>
      <DialogContent title={t('production.records.new')} closeLabel={t('app.close')}>
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        {isStarted && integrity === null && (
          <Alert variant="destructive">{t('error:workflow.transition.integrity_required')}</Alert>
        )}
        <SelectField
          id="prd-rec-step"
          label={t('production.records.step')}
          required
          options={options}
          value={stepId}
          onChange={setStepId}
        />
        {!defs.isPending && options.length === 0 ? (
          <Link to={PROCESS_DEFINITIONS_PATH} className="underline">
            {t('production.records.defineSteps')}
          </Link>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
            disabled={create.isPending}
          >
            {t('app.cancel')}
          </Button>
          <Button
            disabled={create.isPending || integrity === null || parseIntegerText(stepId) === null}
            onClick={() => {
              setSignOpen(true);
            }}
          >
            {t('production.records.new')}
          </Button>
        </div>
      </DialogContent>
      {integrity !== null && (
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="AUTHOR"
          meaningTitle={label('signMeaning', 'AUTHOR')}
          integrity={integrity}
          onSign={run}
          onRecordChanged={() => undefined}
        />
      )}
    </>
  );
}
