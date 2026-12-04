import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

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
      supplierId: source === null ? '' : formatInteger(source.supplierId),
      itemId: source === null ? '' : formatInteger(source.itemId),
      manufacturerName: source?.manufacturerName ?? '',
      validUntil: source?.validUntil ?? '',
      dataSourceCode: source?.dataSourceCode ?? '',
      isPlaceholder: source?.isPlaceholder ?? false,
      changeReason: '',
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof ApprovedSourceForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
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
          dataSourceCode: emptyToNull(v.dataSourceCode),
          isPlaceholder: v.isPlaceholder,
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
          dataSourceCode: emptyToNull(v.dataSourceCode),
          isPlaceholder: v.isPlaceholder,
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
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <ApprovedSourceFormFields form={form} fieldMessage={fieldMessage} idsDisabled={source !== null} />
          {source !== null && (
            <ReasonField
              id="md-asl-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, { shouldValidate: true });
              }}
              error={fieldMessage('changeReason')}
            />
          )}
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
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
