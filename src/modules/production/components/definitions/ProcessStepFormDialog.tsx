import { problemMessage } from '@shahyar/api';
import { FormField, IntegerField } from '@shahyar/form-fields';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useCreateProcessDefinition,
  useUpdateProcessDefinition,
  type ProcessStepDefinitionView,
} from '../../api';
import { SYSTEM_AUDIT_REASON } from '../../../../shared/form';
import { emptyToNull } from '../../formText';
import { BoolField } from '../BoolField';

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
  const [isPlaceholder, setIsPlaceholder] = useState(step?.isPlaceholder ?? false);
  const pending = create.isPending || update.isPending;
  const error = create.error ?? update.error;
  const editing = step !== null;
  const canSave = name.trim() !== '' && parseIntegerText(stepNo) !== null;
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
            isPlaceholder,
            changeReason: SYSTEM_AUDIT_REASON,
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
        isPlaceholder,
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
      <BoolField
        id="prd-step-ph"
        label={t('production.placeholder')}
        checked={isPlaceholder}
        onChange={setIsPlaceholder}
      />
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => {
            onOpenChange(false);
          }}
          disabled={pending}
        >
          {t('app.cancel')}
        </Button>
        <Button onClick={onSave} disabled={pending || !canSave}>
          {t('app.save')}
        </Button>
      </div>
    </DialogContent>
  );
}
