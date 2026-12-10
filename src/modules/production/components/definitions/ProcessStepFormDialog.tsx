import { problemMessage } from '@shahyar/api';
import { FormField, IntegerField } from '@shahyar/form-fields';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  systemAuditReason,
} from '../../../../shared/form';
import {
  useCreateProcessDefinition,
  useUpdateProcessDefinition,
  type ProcessStepDefinitionView,
} from '../../api';
import { CHANGE_REASON_MIN_LENGTH, emptyToNull } from '../../formText';

export function ProcessStepFormDialog({
  open,
  onOpenChange,
  productId,
  step,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly productId: number | null;
  readonly step: ProcessStepDefinitionView | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <ProcessStepFormInner onOpenChange={onOpenChange} productId={productId} step={step} /> : null}
    </Dialog>
  );
}

function ProcessStepFormInner({
  onOpenChange,
  productId,
  step,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly productId: number | null;
  readonly step: ProcessStepDefinitionView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateProcessDefinition();
  const update = useUpdateProcessDefinition();
  const [stepNo, setStepNo] = useState(step === null ? '' : formatInteger(step.stepNo));
  const [name, setName] = useState(step?.name ?? '');
  const [lineCode, setLineCode] = useState(step?.lineCode ?? '');
  const [changeReason, setChangeReason] = useState('');
  const pending = create.isPending || update.isPending;
  const error = create.error ?? update.error;
  const editing = step !== null;
  const canSave =
    name.trim() !== '' &&
    parseIntegerText(stepNo) !== null &&
    (!editing || changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH);
  const onSave = () => {
    const no = parseIntegerText(stepNo);
    if (no === null || !canSave) return;
    if (editing) {
      update.mutate(
        {
          id: step.id,
          rowVersion: step.rowVersion,
          body: {
            stepNo: no,
            name: name.trim(),
            lineCode: emptyToNull(lineCode),
            isPlaceholder: false,
            changeReason: systemAuditReason(changeReason),
          },
        },
        {
          onSuccess: () => {
            onOpenChange(false);
          },
        },
      );
      return;
    }
    if (productId === null) return;
    create.mutate(
      {
        productId,
        stepNo: no,
        name: name.trim(),
        lineCode: emptyToNull(lineCode),
        isPlaceholder: false,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };
  return (
    <DialogContent
      title={editing ? t('production.definitions.edit') : t('production.definitions.new')}
      closeLabel={t('app.close')}
    >
      {error !== null && <Alert variant="destructive">{problemMessage(error)}</Alert>}
      <form
        className={formGridClass}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
        }}
      >
        <IntegerField
          id="prd-step-no"
          label={t('production.definitions.stepNo')}
          required
          value={stepNo}
          onChange={setStepNo}
        />
        <FormField id="prd-step-name" label={t('production.definitions.name')} required>
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
          />
        </FormField>
        <LookupSelect
          id="prd-step-line"
          label={t('production.definitions.line')}
          typeCode="lines"
          value={lineCode}
          onChange={setLineCode}
        />
        {editing && (
          <ChangeReasonField id="prd-step-reason" value={changeReason} onChange={setChangeReason} required />
        )}
        <div className={formFooterClass}>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
            disabled={pending}
          >
            {t('app.cancel')}
          </Button>
          <Button type="button" onClick={onSave} disabled={pending || !canSave}>
            {t('app.save')}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
