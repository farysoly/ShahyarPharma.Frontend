import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useState } from 'react';
import { Controller, useForm, useWatch, type Path } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { isApiError, problemMessage } from '@shahyar/api';
import { FormField, ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';

import {
  useCreateStatusSet,
  useUpdateStatusSet,
  type StatusSetDetailView,
  type UpdateStatusSetRequest,
} from '../../api';
import { CHANGE_REASON_MIN_ERROR } from '../../changeReason';
import { isConfigurationSignatureRequired, toSignatureRequest } from '../../configurationSignature';
import { SetConfigurationSignatureDialog } from '../SetConfigurationSignatureDialog';
import { WORKFLOW_LIMITS } from '../../limits';

const REQUIRED = 'error:validation.required';
const schema = z.object({
  code: z
    .string()
    .trim()
    .min(1, REQUIRED)
    .max(WORKFLOW_LIMITS.codeMaxLength, 'error:validation.length')
    .regex(WORKFLOW_LIMITS.codePattern, 'error:workflow.status_set.code_invalid'),
  name: z.string().trim().min(1, REQUIRED).max(WORKFLOW_LIMITS.nameMaxLength, 'error:validation.length'),
  entityType: z
    .string()
    .trim()
    .min(1, REQUIRED)
    .max(WORKFLOW_LIMITS.entityTypeMaxLength, 'error:validation.length'),
  changeReason: z.string().trim().max(WORKFLOW_LIMITS.changeReasonMaxLength, 'error:validation.length'),
});
type StatusSetForm = z.infer<typeof schema>;

/** Create or edit a status set (name + entity type; code fixed after create). */
export function StatusSetFormDialog({
  open,
  onOpenChange,
  set,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly set: StatusSetDetailView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateStatusSet();
  const update = useUpdateStatusSet();
  const mutation = set === null ? create : update;
  const [signOpen, setSignOpen] = useState(false);
  const editSchema = schema.refine(
    (v) => v.changeReason.trim().length >= WORKFLOW_LIMITS.changeReasonMinLength,
    { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
  );
  const form = useForm<StatusSetForm>({
    resolver: zodResolver(set === null ? schema : editSchema),
    values: {
      code: set?.code ?? '',
      name: set?.name ?? '',
      entityType: set?.entityType ?? '',
      changeReason: '',
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof StatusSetForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const runUpdate = useCallback(
    (signature: UpdateStatusSetRequest['signature']) => {
      const v = form.getValues();
      const done = {
        onSuccess: () => {
          onOpenChange(false);
        },
        onError: (error: unknown) => {
          if (isApiError(error)) {
            for (const [field, text] of Object.entries(error.fieldErrors())) {
              if (field in schema.shape) form.setError(field as Path<StatusSetForm>, { message: text });
            }
          }
          if (isConfigurationSignatureRequired(error)) setSignOpen(true);
        },
      };
      if (set === null) {
        create.mutate({ code: v.code, name: v.name, entityType: v.entityType }, done);
        return;
      }
      update.mutate(
        {
          id: set.id,
          rowVersion: set.rowVersion,
          body: {
            name: v.name,
            entityType: v.entityType,
            changeReason: v.changeReason.trim(),
            signature,
          },
        },
        done,
      );
    },
    [create, form, onOpenChange, set, update],
  );

  const onSubmit = form.handleSubmit(() => {
    runUpdate(null);
  });

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          title={set === null ? t('workflow.createSet') : t('workflow.editSet')}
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
            <Controller
              name="code"
              control={form.control}
              render={({ field }) => (
                <FormField id="wf-set-code" label={t('workflow.code')} required error={fieldMessage('code')}>
                  <Input {...field} disabled={set !== null} className="font-mono" dir="ltr" />
                </FormField>
              )}
            />
            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormField id="wf-set-name" label={t('workflow.name')} required error={fieldMessage('name')}>
                  <Input {...field} />
                </FormField>
              )}
            />
            <Controller
              name="entityType"
              control={form.control}
              render={({ field }) => (
                <FormField
                  id="wf-set-entity"
                  label={t('workflow.entityType')}
                  required
                  error={fieldMessage('entityType')}
                >
                  <Input {...field} className="font-mono" dir="ltr" />
                </FormField>
              )}
            />
            {set !== null && (
              <ReasonField
                id="wf-set-reason"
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
      {set !== null && (
        <SetConfigurationSignatureDialog
          set={set}
          open={signOpen}
          onOpenChange={setSignOpen}
          onSigned={(payload) => {
            runUpdate(toSignatureRequest(payload));
          }}
        />
      )}
    </>
  );
}
