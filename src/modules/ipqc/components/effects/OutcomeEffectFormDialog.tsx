import { problemMessage } from '@shahyar/api';
import { SelectField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  systemAuditReason,
} from '../../../../shared/form';
import { StatusCodeSelect, StatusSetCodeSelect } from '../../../../shared/pickers';
import { useCreateOutcomeEffect, useUpdateOutcomeEffect, type IpqcOutcomeEffectView } from '../../api';
import { controlPointCaption } from '../../controlPointCaption';
import { CHANGE_REASON_MIN_LENGTH, emptyToNull } from '../../formText';
import { IPQC_CONTROL_POINTS } from '../../i18n-keys';
import { BoolField } from '../BoolField';

export function OutcomeEffectFormDialog({
  open,
  onOpenChange,
  effect,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly effect: IpqcOutcomeEffectView | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <OutcomeEffectFormInner onOpenChange={onOpenChange} effect={effect} /> : null}
    </Dialog>
  );
}

function OutcomeEffectFormInner({
  onOpenChange,
  effect,
}: {
  readonly onOpenChange: (open: boolean) => void;
  readonly effect: IpqcOutcomeEffectView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateOutcomeEffect();
  const update = useUpdateOutcomeEffect();
  const [controlPoint, setControlPoint] = useState(effect?.controlPoint ?? 'P15');
  const [outcomeCode, setOutcomeCode] = useState(effect?.outcomeCode ?? '');
  const [targetStatusSetCode, setTargetStatusSetCode] = useState(effect?.targetStatusSetCode ?? '');
  const [targetStatusCode, setTargetStatusCode] = useState(effect?.targetStatusCode ?? '');
  const [createsDeviation, setCreatesDeviation] = useState(effect?.createsDeviation ?? false);
  const [changeReason, setChangeReason] = useState('');
  const pending = create.isPending || update.isPending;
  const error = create.error ?? update.error;
  const editing = effect !== null;
  const canSave =
    outcomeCode.trim() !== '' && (!editing || changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH);
  const onSave = () => {
    if (!canSave) return;
    if (editing) {
      update.mutate(
        {
          id: effect.id,
          rowVersion: effect.rowVersion,
          body: {
            targetStatusSetCode: emptyToNull(targetStatusSetCode),
            targetStatusCode: emptyToNull(targetStatusCode),
            createsDeviation,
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
    create.mutate(
      {
        controlPoint,
        outcomeCode,
        targetStatusSetCode: emptyToNull(targetStatusSetCode),
        targetStatusCode: emptyToNull(targetStatusCode),
        createsDeviation,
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
      title={editing ? t('ipqc.effects.edit') : t('ipqc.effects.new')}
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
        <SelectField
          id="ipqc-ef-point"
          label={t('ipqc.effects.point')}
          required
          disabled={editing}
          options={IPQC_CONTROL_POINTS.map((p) => ({
            value: p,
            label: controlPointCaption(t, p),
          }))}
          value={controlPoint}
          onChange={setControlPoint}
        />
        <LookupSelect
          id="ipqc-ef-out"
          label={t('ipqc.effects.outcome')}
          typeCode="ipqcOutcomes"
          value={outcomeCode}
          onChange={setOutcomeCode}
          required
          disabled={editing}
        />
        <StatusSetCodeSelect
          id="ipqc-ef-set"
          label={t('ipqc.effects.targetSet')}
          value={targetStatusSetCode}
          onChange={(code) => {
            setTargetStatusSetCode(code);
            setTargetStatusCode('');
          }}
        />
        <StatusCodeSelect
          id="ipqc-ef-st"
          label={t('ipqc.effects.targetStatus')}
          statusSetCode={targetStatusSetCode}
          value={targetStatusCode}
          onChange={setTargetStatusCode}
        />
        <BoolField
          id="ipqc-ef-dev"
          label={t('ipqc.effects.createsDeviation')}
          checked={createsDeviation}
          onChange={setCreatesDeviation}
        />
        {editing && (
          <ChangeReasonField id="ipqc-ef-reason" value={changeReason} onChange={setChangeReason} required />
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
