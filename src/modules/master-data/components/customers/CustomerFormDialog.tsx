import { zodResolver } from '@hookform/resolvers/zod';
import { FormErrorAlert, FormField } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent, Input } from '@shahyar/ui';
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
import { useCreateCustomer, useUpdateCustomer, type CustomerView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { customerEditFormSchema, customerFormSchema, type CustomerForm } from './customerFormSchema';

export function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly customer: CustomerView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const mutation = customer === null ? create : update;
  const form = useForm<CustomerForm>({
    resolver: zodResolver(customer === null ? customerFormSchema : customerEditFormSchema),
    values: {
      code: customer?.code ?? '',
      name: customer?.name ?? '',
      changeReason: SYSTEM_AUDIT_REASON,
    },
  });
  const name = useWatch({ control: form.control, name: 'name' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof CustomerForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    const shared = {
      code: customer === null ? null : emptyToNull(v.code),
      name: v.name.trim(),
      dataSourceCode: DataSourceCode.Manual,
      isPlaceholder: false,
    };
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, customerFormSchema.shape, form.setError);
      },
    };
    if (customer === null) {
      create.mutate(shared, done);
      return;
    }
    update.mutate(
      {
        id: customer.id,
        rowVersion: customer.rowVersion,
        body: { ...shared, changeReason: emptyToNull(v.changeReason) },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={customer === null ? t('masterData.customer.create') : t('masterData.customer.edit')}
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
          <FormField
            id="md-cust-name"
            label={t('masterData.name')}
            required
            error={fieldMessage('name', t('masterData.name'))}
          >
            <Input
              value={name}
              onChange={(e) => {
                form.setValue('name', e.target.value, setValueValidateOpts(form.formState, 'name'));
              }}
            />
          </FormField>
          {customer !== null && (
            <ChangeReasonField
              id="md-cust-reason"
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
