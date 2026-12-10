import { problemMessage } from '@shahyar/api';
import { DecimalField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  CHANGE_REASON_MIN_LENGTH,
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  systemAuditReason,
} from '../../../../shared/form';
import { useSetPlanningParameter, type PlanningParameterItemView } from '../../api';

export function PlanningParameterDialog({
  open,
  onOpenChange,
  item,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly item: PlanningParameterItemView | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <PlanningParameterInner item={item} onOpenChange={onOpenChange} /> : null}
    </Dialog>
  );
}

function PlanningParameterInner({
  item,
  onOpenChange,
}: {
  readonly item: PlanningParameterItemView | null;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const save = useSetPlanningParameter();
  const isEdit = item !== null;
  const [parameterCode, setParameterCode] = useState(item?.parameterCode ?? '');
  const [value, setValue] = useState(item?.value ?? '');
  const [changeReason, setChangeReason] = useState('');
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const reasonReady = !isEdit || changeReason.trim().length >= CHANGE_REASON_MIN_LENGTH;
  const submit = () => {
    setAttemptedSubmit(true);
    if (!reasonReady) return;
    const rowVersion = item?.rowVersion;
    save.mutate(
      {
        ...(rowVersion === undefined ? {} : { rowVersion }),
        body: {
          parameterCode,
          productId: item?.productId ?? null,
          value,
          ifMatch: rowVersion ?? null,
          changeReason: isEdit ? changeReason.trim() : systemAuditReason(changeReason),
        },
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
      title={isEdit ? t('planning.editParameter') : t('planning.addParameter')}
      closeLabel={t('app.close')}
    >
      {save.isError && <Alert variant="destructive">{problemMessage(save.error)}</Alert>}
      <form
        className={formGridClass}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <LookupSelect
          id="pln-param-code"
          label={t('planning.parameter')}
          typeCode="planParams"
          value={parameterCode}
          onChange={setParameterCode}
          required
          disabled={isEdit}
        />
        <DecimalField
          id="pln-param-value"
          label={t('planning.value')}
          kind="quantity"
          value={value}
          onChange={setValue}
          required
        />
        {isEdit && (
          <ChangeReasonField
            id="pln-param-reason"
            value={changeReason}
            onChange={setChangeReason}
            required
            submitted={attemptedSubmit}
          />
        )}
        <div className={formFooterClass}>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('planning.cancel')}
          </Button>
          <Button type="submit" disabled={save.isPending || !reasonReady}>
            {t('planning.save')}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
