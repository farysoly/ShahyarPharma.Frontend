import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useState } from 'react';
import { useForm, useWatch, type Path } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { isApiError } from '@shahyar/api';
import { FormErrorAlert } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Button, Dialog, DialogContent } from '@shahyar/ui';

import {
  useCreateStatus,
  useUpdateStatus,
  type StatusDefinitionView,
  type StatusSetDetailView,
  type UpdateStatusRequest,
} from '../../api';
import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
  SYSTEM_AUDIT_REASON,
} from '../../../../shared/form';
import { CHANGE_REASON_MIN_ERROR } from '../../changeReason';
import { isConfigurationSignatureRequired, toSignatureRequest } from '../../configurationSignature';
import { WORKFLOW_LIMITS } from '../../limits';
import { SetConfigurationSignatureDialog } from '../SetConfigurationSignatureDialog';
import { statusFormSchema, type StatusForm } from './statusFormShared';
import { StatusFormFlags } from './StatusFormFlags';
import { StatusFormLifecycle } from './StatusFormLifecycle';
import { StatusFormMainFields } from './StatusFormMainFields';

const changeReasonSchema = statusFormSchema.refine(
  (v) => v.changeReason.trim().length >= WORKFLOW_LIMITS.changeReasonMinLength,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

/** Create or edit a status definition inside one set. */
export function StatusFormDialog({
  open,
  onOpenChange,
  set,
  status,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly set: StatusSetDetailView;
  readonly status: StatusDefinitionView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateStatus();
  const update = useUpdateStatus();
  const mutation = status === null ? create : update;
  const [signOpen, setSignOpen] = useState(false);
  const setRowVersion = set.rowVersion;
  const form = useForm<StatusForm>({
    resolver: zodResolver(changeReasonSchema),
    values: {
      code: status?.code ?? '',
      name: status?.name ?? '',
      color: status?.color ?? 'blue',
      sortOrder: status === null ? '0' : String(status.sortOrder),
      isInitial: status?.isInitial ?? false,
      isTerminal: status?.isTerminal ?? false,
      isConsumable: status?.isConsumable ?? false,
      isAllocatable: status?.isAllocatable ?? false,
      isSaleable: status?.isSaleable ?? false,
      countsInStock: status?.countsInStock ?? true,
      isSystemLocked: status?.isSystemLocked ?? false,
      systemMeaning: status?.systemMeaning ?? '',
      changeReason: SYSTEM_AUDIT_REASON,
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof StatusForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);

  const runSubmit = useCallback(
    (signature: UpdateStatusRequest['signature']) => {
      const v = form.getValues();
      const sortOrder = parseIntegerText(v.sortOrder) ?? 0;
      const systemMeaning = v.systemMeaning === '' ? null : v.systemMeaning;
      const reason = v.changeReason.trim();
      const done = {
        onSuccess: () => {
          onOpenChange(false);
        },
        onError: (error: unknown) => {
          if (!isApiError(error)) return;
          for (const [field, text] of Object.entries(error.fieldErrors())) {
            if (field in statusFormSchema.shape) form.setError(field as Path<StatusForm>, { message: text });
          }
          if (isConfigurationSignatureRequired(error)) setSignOpen(true);
        },
      };
      const body: UpdateStatusRequest = {
        name: v.name,
        color: v.color,
        sortOrder,
        isInitial: v.isInitial,
        isTerminal: v.isTerminal,
        isConsumable: v.isConsumable,
        isAllocatable: v.isAllocatable,
        isSaleable: v.isSaleable,
        countsInStock: v.countsInStock,
        isSystemLocked: v.isSystemLocked,
        systemMeaning,
        changeReason: reason,
        signature,
      };
      if (status === null) {
        create.mutate(
          {
            setId: set.id,
            rowVersion: setRowVersion,
            body: { ...body, code: null },
          },
          done,
        );
        return;
      }
      update.mutate({ setId: set.id, statusId: status.id, rowVersion: setRowVersion, body }, done);
    },
    [create, form, onOpenChange, set.id, setRowVersion, status, update],
  );

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          title={status === null ? t('workflow.createStatus') : t('workflow.editStatus')}
          closeLabel={t('app.close')}
        >
          {mutation.isError && <FormErrorAlert error={mutation.error} />}
          <form
            className={formGridClass}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit(() => {
                runSubmit(null);
              })();
            }}
          >
            <StatusFormMainFields control={form.control} fieldMessage={fieldMessage} />
            <StatusFormFlags control={form.control} />
            <ChangeReasonField
              id="wf-st-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, setValueValidateOpts(form.formState, 'changeReason'));
              }}
              error={fieldMessage('changeReason', t('shared.reason.label'))}
            />
            {status !== null && (
              <StatusFormLifecycle
                set={set}
                status={status}
                rowVersion={setRowVersion}
                changeReason={changeReason}
                onClose={() => {
                  onOpenChange(false);
                }}
                onReasonValidationError={(key) => {
                  form.setError('changeReason', { message: key });
                }}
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
      <SetConfigurationSignatureDialog
        set={set}
        open={signOpen}
        onOpenChange={setSignOpen}
        onSigned={(payload) => {
          runSubmit(toSignatureRequest(payload));
        }}
      />
    </>
  );
}
