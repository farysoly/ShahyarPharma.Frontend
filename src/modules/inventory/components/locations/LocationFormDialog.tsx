import { useDialogFormReset } from '@shahyar/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormErrorAlert } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
  SYSTEM_AUDIT_REASON,
} from '../../../../shared/form';
import { useCreateLocation, useUpdateLocation, type LocationView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { LocationFormFields } from './LocationFormFields';
import { locationEditFormSchema, locationFormSchema, type LocationForm } from './locationFormSchema';

function toForm(location: LocationView | null): LocationForm {
  return {
    code: location?.code ?? '',
    name: location?.name ?? '',
    zoneCode: location?.zoneCode ?? '',
    storageConditionCode: location?.storageConditionCode ?? '',
    changeReason: SYSTEM_AUDIT_REASON,
  };
}

export function LocationFormDialog({
  open,
  onOpenChange,
  location,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly location: LocationView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateLocation();
  const update = useUpdateLocation();
  const mutation = location === null ? create : update;
  const form = useForm<LocationForm>({
    resolver: zodResolver(location === null ? locationFormSchema : locationEditFormSchema),
    values: toForm(location),
  });
  useDialogFormReset(open, () => {
    form.reset(toForm(location));
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof LocationForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, locationFormSchema.shape, form.setError);
      },
    };
    if (location === null) {
      create.mutate(
        {
          code: null,
          name: v.name.trim(),
          zoneCode: v.zoneCode.trim(),
          storageConditionCode: emptyToNull(v.storageConditionCode),
        },
        done,
      );
      return;
    }
    update.mutate(
      {
        id: location.id,
        rowVersion: location.rowVersion,
        body: {
          name: v.name.trim(),
          zoneCode: v.zoneCode.trim(),
          storageConditionCode: emptyToNull(v.storageConditionCode),
          changeReason: emptyToNull(v.changeReason),
        },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={location === null ? t('inventory.locations.create') : t('inventory.locations.edit')}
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
          <LocationFormFields control={form.control} fieldMessage={fieldMessage} />
          {location !== null && (
            <ChangeReasonField
              id="loc-reason"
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
