import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useState } from 'react';
import { Controller, useForm, useWatch, type Path } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { isApiError } from '@shahyar/api';
import { FormErrorAlert, FormField, SelectField } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent, Input } from '@shahyar/ui';

import {
  useCreateStatusSet,
  useUpdateStatusSet,
  type StatusSetDetailView,
  type UpdateStatusSetRequest,
} from '../../api';
import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
  SYSTEM_AUDIT_REASON,
} from '../../../../shared/form';
import { useCodeLabel } from '../../../../shared/labels';
import { entityTypeSelectOptions } from '../../entityTypeSelectOptions';
import { CHANGE_REASON_MIN_ERROR } from '../../changeReason';
import { isConfigurationSignatureRequired, toSignatureRequest } from '../../configurationSignature';
import { SetConfigurationSignatureDialog } from '../SetConfigurationSignatureDialog';
import { WORKFLOW_LIMITS } from '../../limits';

const REQUIRED = 'error:validation.required';
const schema = z.object({
  code: z.string(),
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
  const { label } = useCodeLabel();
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
      changeReason: SYSTEM_AUDIT_REASON,
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof StatusSetForm, fieldLabel: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, fieldLabel, t, kind);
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
        create.mutate({ code: null, name: v.name, entityType: v.entityType }, done);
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
          {mutation.isError && <FormErrorAlert error={mutation.error} />}
          <form
            className={formGridClass}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void onSubmit();
            }}
          >
            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormField
                  id="wf-set-name"
                  label={t('workflow.name')}
                  required
                  error={fieldMessage('name', t('workflow.name'))}
                >
                  <Input {...field} />
                </FormField>
              )}
            />
            <Controller
              name="entityType"
              control={form.control}
              render={({ field }) => {
                const options = [...entityTypeSelectOptions(label)];
                if (field.value !== '' && !options.some((row) => row.value === field.value)) {
                  options.unshift({
                    value: field.value,
                    label: label('entityType', field.value),
                  });
                }
                return (
                  <SelectField
                    id="wf-set-entity"
                    label={t('workflow.entityType')}
                    required
                    error={fieldMessage('entityType', t('workflow.entityType'), 'select')}
                    options={options}
                    value={field.value}
                    onChange={field.onChange}
                  />
                );
              }}
            />
            {set !== null && (
              <ChangeReasonField
                id="wf-set-reason"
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
