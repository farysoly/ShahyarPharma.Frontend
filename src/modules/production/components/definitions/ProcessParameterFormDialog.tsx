import { DecimalField, FormErrorAlert, FormField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  systemAuditReason,
} from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import {
  useCreateProcessParameter,
  useUpdateProcessParameter,
  type ProcessParameterDefinitionView,
} from '../../api';
import { CHANGE_REASON_MIN_LENGTH, emptyToNull } from '../../formText';
import { BoolField } from '../BoolField';

export function ProcessParameterFormDialog({
  open,
  onOpenChange,
  stepId,
  stepRowVersion,
  parameter,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly stepId: number;
  readonly stepRowVersion: string;
  readonly parameter: ProcessParameterDefinitionView | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <ProcessParameterFormInner
          onOpenChange={onOpenChange}
          stepId={stepId}
          stepRowVersion={stepRowVersion}
          parameter={parameter}
        />
      ) : null}
    </Dialog>
  );
}

function ProcessParameterFormInner({
  onOpenChange,
  stepId,
  stepRowVersion,
  parameter,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly stepId: number;
  readonly stepRowVersion: string;
  readonly parameter: ProcessParameterDefinitionView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateProcessParameter();
  const update = useUpdateProcessParameter();
  const code = parameter?.code ?? '';
  const [name, setName] = useState(parameter?.name ?? '');
  const initialUnitId = parameter?.unitId;
  const [unitId, setUnitId] = useState(typeof initialUnitId === 'number' ? toIdValue(initialUnitId) : '');
  const [minValue, setMinValue] = useState(parameter?.minValue ?? '');
  const [maxValue, setMaxValue] = useState(parameter?.maxValue ?? '');
  const [isIpc, setIsIpc] = useState(parameter?.isIpc ?? false);
  const [isCritical, setIsCritical] = useState(parameter?.isCritical ?? false);
  const [changeReason, setChangeReason] = useState('');
  const pending = create.isPending || update.isPending;
  const error = create.error ?? update.error;
  const editing = parameter !== null;
  const canSave = name.trim() !== '' && (!editing || changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH);
  const fields = () => ({
    name: name.trim(),
    unitId: parseIntegerText(unitId),
    minValue: emptyToNull(minValue),
    maxValue: emptyToNull(maxValue),
    isIpc,
    isCritical,
    isPlaceholder: false,
  });
  const onSave = () => {
    if (!canSave) return;
    if (editing) {
      update.mutate(
        {
          id: stepId,
          parameterId: parameter.id,
          rowVersion: parameter.rowVersion,
          body: { ...fields(), code: code.trim(), changeReason: systemAuditReason(changeReason) },
        },
        {
          onSuccess: () => {
            onOpenChange(false);
          },
        },
      );
      return;
    }
    create.mutate(
      { id: stepId, rowVersion: stepRowVersion, body: { ...fields(), code: null } },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };
  return (
    <DialogContent
      title={editing ? t('production.parameters.edit') : t('production.parameters.new')}
      closeLabel={t('app.close')}
    >
      <div className={formGridClass}>
        {error !== null && (
          <div className="md:col-span-2">
            <FormErrorAlert error={error} />
          </div>
        )}
        <FormField id="prd-par-name" label={t('production.parameters.name')} required>
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
          />
        </FormField>
        <FormField id="prd-par-unit" label={t('production.parameters.unit')}>
          <Input
            className="font-mono"
            dir="ltr"
            value={unitId}
            onChange={(e) => {
              setUnitId(e.target.value);
            }}
          />
        </FormField>
        <DecimalField
          id="prd-par-min"
          label={t('production.parameters.min')}
          kind="quantity"
          value={minValue}
          onChange={setMinValue}
        />
        <DecimalField
          id="prd-par-max"
          label={t('production.parameters.max')}
          kind="quantity"
          value={maxValue}
          onChange={setMaxValue}
        />
        <BoolField
          id="prd-par-ipc"
          label={t('production.parameters.isIpc')}
          checked={isIpc}
          onChange={setIsIpc}
        />
        <BoolField
          id="prd-par-crit"
          label={t('production.parameters.isCritical')}
          checked={isCritical}
          onChange={setIsCritical}
        />
        {editing && (
          <ChangeReasonField id="prd-par-reason" value={changeReason} onChange={setChangeReason} required />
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
      </div>
    </DialogContent>
  );
}
