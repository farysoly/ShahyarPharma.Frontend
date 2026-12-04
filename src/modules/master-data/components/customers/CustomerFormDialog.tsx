import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { FormField, ReasonField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateCustomer, useUpdateCustomer, type CustomerView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { CheckboxField } from '../CheckboxField';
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
      dataSourceCode: customer?.dataSourceCode ?? '',
      isPlaceholder: customer?.isPlaceholder ?? false,
      changeReason: '',
    },
  });
  const code = useWatch({ control: form.control, name: 'code' });
  const name = useWatch({ control: form.control, name: 'name' });
  const dataSourceCode = useWatch({ control: form.control, name: 'dataSourceCode' });
  const isPlaceholder = useWatch({ control: form.control, name: 'isPlaceholder' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof CustomerForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const onSubmit = form.handleSubmit((v) => {
    const shared = {
      code: emptyToNull(v.code),
      name: v.name.trim(),
      dataSourceCode: emptyToNull(v.dataSourceCode),
      isPlaceholder: v.isPlaceholder,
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
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <FormField id="md-cust-code" label={t('masterData.code')} error={fieldMessage('code')}>
            <Input
              className="font-mono"
              dir="ltr"
              disabled={customer !== null}
              value={code}
              onChange={(e) => {
                form.setValue('code', e.target.value, { shouldValidate: true });
              }}
            />
          </FormField>
          <FormField id="md-cust-name" label={t('masterData.name')} required error={fieldMessage('name')}>
            <Input
              value={name}
              onChange={(e) => {
                form.setValue('name', e.target.value, { shouldValidate: true });
              }}
            />
          </FormField>
          <LookupSelect
            id="md-cust-source"
            label={t('masterData.dataSource')}
            typeCode="dataSources"
            value={dataSourceCode}
            onChange={(v) => {
              form.setValue('dataSourceCode', v, { shouldValidate: true });
            }}
            error={fieldMessage('dataSourceCode')}
          />
          <CheckboxField
            id="md-cust-placeholder"
            label={t('masterData.placeholder')}
            checked={isPlaceholder}
            onChange={(v) => {
              form.setValue('isPlaceholder', v);
            }}
          />
          {customer !== null && (
            <ReasonField
              id="md-cust-reason"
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
