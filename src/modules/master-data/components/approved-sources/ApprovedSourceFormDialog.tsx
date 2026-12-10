import { zodResolver } from '@hookform/resolvers/zod';
import { FormErrorAlert } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { DataSourceCode } from '../../../../shared/dataSource';
import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
  SYSTEM_AUDIT_REASON,
} from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { useCreateApprovedSource, useUpdateApprovedSource, type ApprovedSourceView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { ApprovedSourceFormFields } from './ApprovedSourceFormFields';
import {
  approvedSourceEditFormSchema,
  approvedSourceFormSchema,
  type ApprovedSourceForm,
} from './approvedSourceFormSchema';

export function ApprovedSourceFormDialog({
  open,
  onOpenChange,
  source,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly source: ApprovedSourceView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateApprovedSource();
  const update = useUpdateApprovedSource();
  const mutation = source === null ? create : update;
  const form = useForm<ApprovedSourceForm>({
    resolver: zodResolver(source === null ? approvedSourceFormSchema : approvedSourceEditFormSchema),
    values: {
      supplierId: source === null ? '' : toIdValue(source.supplierId),
      itemId: source === null ? '' : toIdValue(source.itemId),
      manufacturerName: source?.manufacturerName ?? '',
      validUntil: source?.validUntil ?? '',
      changeReason: SYSTEM_AUDIT_REASON,
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof ApprovedSourceForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, approvedSourceFormSchema.shape, form.setError);
      },
    };
    if (source === null) {
      const supplierId = parseIntegerText(v.supplierId);
      const itemId = parseIntegerText(v.itemId);
      if (supplierId === null || itemId === null) return;
      create.mutate(
        {
          supplierId,
          itemId,
          manufacturerName: emptyToNull(v.manufacturerName),
          validUntil: emptyToNull(v.validUntil),
          dataSourceCode: DataSourceCode.Manual,
          isPlaceholder: false,
        },
        done,
      );
      return;
    }
    update.mutate(
      {
        id: source.id,
        rowVersion: source.rowVersion,
        body: {
          manufacturerName: emptyToNull(v.manufacturerName),
          validUntil: emptyToNull(v.validUntil),
          dataSourceCode: DataSourceCode.Manual,
          isPlaceholder: false,
          changeReason: emptyToNull(v.changeReason),
        },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={source === null ? t('masterData.asl.create') : t('masterData.asl.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <form
          className={formGridClass}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <ApprovedSourceFormFields form={form} fieldMessage={fieldMessage} idsDisabled={source !== null} />
          {source !== null && (
            <ChangeReasonField
              id="md-asl-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, setValueValidateOpts(form.formState, 'changeReason'));
              }}
              error={fieldMessage('changeReason', t('shared.reason.label'))}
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
              {t('app.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
