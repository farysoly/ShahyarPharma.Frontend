import { isApiError, problemMessage } from '@shahyar/api';
import { Link } from '@tanstack/react-router';
import { FormField, SelectField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Textarea } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FgLotPicker, LotPicker, PlannedBatchPicker } from '../../../../shared/pickers';
import { useCreateDeviation } from '../../api';
import { emptyToNull, requiredInteger } from '../../formText';

const REF_TYPES = [
  { value: 'Planning.PlannedBatch', labelKey: 'qa.ref.batch' },
  { value: 'Inventory.Lot', labelKey: 'qa.ref.lot' },
  { value: 'FinishedGoods.Lot', labelKey: 'qa.ref.fgLot' },
] as const;

export function DeviationFormDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const create = useCreateDeviation();
  const [classCode, setClassCode] = useState('');
  const [refType, setRefType] = useState('Planning.PlannedBatch');
  const [refId, setRefId] = useState('');
  const [description, setDescription] = useState('');
  const [immediateAction, setImmediateAction] = useState('');
  const seriesMissing =
    create.isError && isApiError(create.error) && create.error.code === 'reference.number_series.not_found';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('qa.deviations.create')} closeLabel={t('app.close')}>
        {seriesMissing && (
          <Alert variant="warning">
            {t('qa.deviations.seriesMissing')}{' '}
            <Link to="/settings/number-series" className="underline">
              {t('ref.series.openPage')}
            </Link>
          </Alert>
        )}
        {create.isError && !seriesMissing && (
          <Alert variant="destructive">{problemMessage(create.error)}</Alert>
        )}
        <LookupSelect
          id="qa-class"
          label={t('qa.deviations.class')}
          typeCode="deviationClasses"
          value={classCode}
          onChange={setClassCode}
          required
        />
        <SelectField
          id="qa-ref-type"
          label={t('qa.deviations.refType')}
          options={REF_TYPES.map((r) => ({ value: r.value, label: t(r.labelKey) }))}
          value={refType}
          onChange={(next) => {
            setRefType(next);
            setRefId('');
          }}
          required
        />
        {refType === 'Planning.PlannedBatch' && (
          <PlannedBatchPicker
            id="qa-ref-id"
            label={t('qa.deviations.refId')}
            value={refId}
            onChange={setRefId}
          />
        )}
        {refType === 'Inventory.Lot' && (
          <LotPicker id="qa-ref-id" label={t('qa.deviations.refId')} value={refId} onChange={setRefId} />
        )}
        {refType === 'FinishedGoods.Lot' && (
          <FgLotPicker id="qa-ref-id" label={t('qa.deviations.refId')} value={refId} onChange={setRefId} />
        )}
        <FormField id="qa-desc" label={t('qa.deviations.description')} required>
          <Textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
            }}
          />
        </FormField>
        <FormField id="qa-action" label={t('qa.deviations.immediateAction')}>
          <Textarea
            value={immediateAction}
            onChange={(e) => {
              setImmediateAction(e.target.value);
            }}
          />
        </FormField>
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
            disabled={create.isPending || classCode === '' || description.trim() === ''}
            onClick={() => {
              create.mutate(
                {
                  classCode,
                  refType,
                  refId: requiredInteger(refId),
                  description: description.trim(),
                  immediateAction: emptyToNull(immediateAction),
                  registeredDate: null,
                },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                    setDescription('');
                    setImmediateAction('');
                  },
                },
              );
            }}
          >
            {t('app.save')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
