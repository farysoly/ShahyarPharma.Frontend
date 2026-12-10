import { problemMessage } from '@shahyar/api';
import { FormField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Textarea } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField } from '../../../../shared/form';
import { useUpdateDeviation, type DeviationDetail } from '../../api';
import { emptyToNull } from '../../formText';

export function EditDeviationDialog({
  open,
  onOpenChange,
  deviation,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly deviation: DeviationDetail;
}) {
  const { t } = useTranslation();
  const update = useUpdateDeviation();
  const [classCode, setClassCode] = useState(deviation.classCode);
  const [description, setDescription] = useState(deviation.description);
  const [immediateAction, setImmediateAction] = useState(deviation.immediateAction ?? '');
  const [changeReason, setChangeReason] = useState('');
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('qa.deviations.edit')} closeLabel={t('app.close')}>
        {update.isError && <Alert variant="destructive">{problemMessage(update.error)}</Alert>}
        <LookupSelect
          id="qa-edit-class"
          label={t('qa.deviations.class')}
          typeCode="deviationClasses"
          value={classCode}
          onChange={setClassCode}
          required
        />
        <FormField id="qa-edit-desc" label={t('qa.deviations.description')} required>
          <Textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
            }}
          />
        </FormField>
        <FormField id="qa-edit-action" label={t('qa.deviations.immediateAction')}>
          <Textarea
            value={immediateAction}
            onChange={(e) => {
              setImmediateAction(e.target.value);
            }}
          />
        </FormField>
        <ChangeReasonField id="qa-edit-reason" value={changeReason} onChange={setChangeReason} required />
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
            disabled={
              update.isPending ||
              classCode === '' ||
              description.trim() === '' ||
              changeReason.trim().length < 5
            }
            onClick={() => {
              update.mutate(
                {
                  id: deviation.id,
                  rowVersion: deviation.versionNumber,
                  body: {
                    classCode,
                    description: description.trim(),
                    immediateAction: emptyToNull(immediateAction),
                    dueDate: deviation.dueDate,
                    changeReason: changeReason.trim(),
                  },
                },
                {
                  onSuccess: () => {
                    onOpenChange(false);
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
