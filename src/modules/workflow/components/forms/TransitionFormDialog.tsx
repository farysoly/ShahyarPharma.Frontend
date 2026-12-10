import { FormErrorAlert } from '@shahyar/form-fields';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useMemo, useState } from 'react';
import { useForm, useWatch, type Path } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { isApiError } from '@shahyar/api';
import { parseIntegerText } from '@shahyar/lib';
import { Button, Dialog, DialogContent } from '@shahyar/ui';

import {
  useCreateTransition,
  useSignatureMeaningOptions,
  useTransitionPermissionOptions,
  useUpdateTransition,
  type StatusSetDetailView,
  type TransitionDefinitionView,
  type UpdateTransitionRequest,
} from '../../api';
import {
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
import { transitionFormSchema, type TransitionForm } from './transitionFormShared';
import { TransitionFormDefinitionFields } from './TransitionFormDefinitionFields';
import { TransitionFormRouteFields } from './TransitionFormRouteFields';
import { TransitionFormLifecycle } from './TransitionFormLifecycle';

const changeReasonSchema = transitionFormSchema.refine(
  (v) => v.changeReason.trim().length >= WORKFLOW_LIMITS.changeReasonMinLength,
  { path: ['changeReason'], error: CHANGE_REASON_MIN_ERROR },
);

/** Create or edit a transition inside one status set. */
export function TransitionFormDialog({
  open,
  onOpenChange,
  set,
  transition,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly set: StatusSetDetailView;
  readonly transition: TransitionDefinitionView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateTransition();
  const update = useUpdateTransition();
  const permissions = useTransitionPermissionOptions(transition?.permissionCode);
  const meanings = useSignatureMeaningOptions();
  const mutation = transition === null ? create : update;
  const [signOpen, setSignOpen] = useState(false);
  const setRowVersion = set.rowVersion;
  const statusOptions = useMemo(
    () =>
      set.statuses
        .filter((s) => s.isActive)
        .map((s) => ({ value: String(s.id), label: `${s.code} — ${s.name}` })),
    [set.statuses],
  );
  const form = useForm<TransitionForm>({
    resolver: zodResolver(changeReasonSchema),
    values: {
      fromStatusId: transition === null ? '' : String(transition.fromStatusId),
      toStatusId: transition === null ? '' : String(transition.toStatusId),
      code: transition?.code ?? '',
      name: transition?.name ?? '',
      permissionCode: transition?.permissionCode ?? '',
      signatureMeaningCode: transition?.signatureMeaningCode ?? '',
      requiresReason: transition?.requiresReason ?? false,
      isAutomatic: transition?.isAutomatic ?? false,
      changeReason: SYSTEM_AUDIT_REASON,
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const requiresReason = useWatch({ control: form.control, name: 'requiresReason' });
  const isAutomatic = useWatch({ control: form.control, name: 'isAutomatic' });
  const fieldMessage = (name: keyof TransitionForm, fieldLabel: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, fieldLabel, t, kind);

  const runSubmit = useCallback(
    (signature: UpdateTransitionRequest['signature']) => {
      const v = form.getValues();
      const signatureMeaningCode = v.signatureMeaningCode === '' ? null : v.signatureMeaningCode;
      const done = {
        onSuccess: () => {
          onOpenChange(false);
        },
        onError: (error: unknown) => {
          if (!isApiError(error)) return;
          for (const [field, text] of Object.entries(error.fieldErrors())) {
            if (field in transitionFormSchema.shape)
              form.setError(field as Path<TransitionForm>, { message: text });
          }
          if (isConfigurationSignatureRequired(error)) setSignOpen(true);
        },
      };
      const reason = v.changeReason.trim();
      if (transition === null) {
        const fromStatusId = parseIntegerText(v.fromStatusId);
        const toStatusId = parseIntegerText(v.toStatusId);
        if (fromStatusId === null || toStatusId === null) return;
        create.mutate(
          {
            setId: set.id,
            rowVersion: setRowVersion,
            body: {
              fromStatusId,
              toStatusId,
              code: null,
              name: v.name,
              permissionCode: v.permissionCode,
              signatureMeaningCode,
              requiresReason: v.requiresReason,
              isAutomatic: v.isAutomatic,
              changeReason: reason,
              signature,
            },
          },
          done,
        );
        return;
      }
      update.mutate(
        {
          setId: set.id,
          transitionId: transition.id,
          rowVersion: setRowVersion,
          body: {
            name: v.name,
            permissionCode: v.permissionCode,
            signatureMeaningCode,
            requiresReason: v.requiresReason,
            isAutomatic: v.isAutomatic,
            changeReason: reason,
            signature,
          },
        },
        done,
      );
    },
    [create, form, onOpenChange, set.id, setRowVersion, transition, update],
  );

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          title={transition === null ? t('workflow.createTransition') : t('workflow.editTransition')}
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
            {transition === null && (
              <TransitionFormRouteFields
                control={form.control}
                statusOptions={statusOptions}
                fieldMessage={fieldMessage}
              />
            )}
            <TransitionFormDefinitionFields
              control={form.control}
              fieldMessage={fieldMessage}
              permissionOptions={permissions.data ?? []}
              meaningOptions={meanings.data ?? [{ value: '', label: '—' }]}
              permissionsPending={permissions.isPending}
              meaningsPending={meanings.isPending}
              requiresReason={requiresReason}
              isAutomatic={isAutomatic}
              onRequiresReason={(v) => {
                form.setValue('requiresReason', v);
              }}
              onAutomatic={(v) => {
                form.setValue('isAutomatic', v);
              }}
              changeReason={changeReason}
              onChangeReason={(v) => {
                form.setValue('changeReason', v, setValueValidateOpts(form.formState, 'changeReason'));
              }}
            />
            {transition !== null && (
              <TransitionFormLifecycle
                set={set}
                transition={transition}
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
