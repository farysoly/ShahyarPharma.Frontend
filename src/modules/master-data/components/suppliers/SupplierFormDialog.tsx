import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateSupplier, useUpdateSupplier, type SupplierView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { SupplierFormFields } from './SupplierFormFields';
import { supplierEditFormSchema, supplierFormSchema, type SupplierForm } from './supplierFormSchema';

export function SupplierFormDialog({
  open,
  onOpenChange,
  supplier,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly supplier: SupplierView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateSupplier();
  const update = useUpdateSupplier();
  const mutation = supplier === null ? create : update;
  const form = useForm<SupplierForm>({
    resolver: zodResolver(supplier === null ? supplierFormSchema : supplierEditFormSchema),
    values: {
      code: supplier?.code ?? '',
      name: supplier?.name ?? '',
      contactName: supplier?.contactName ?? '',
      phone: supplier?.phone ?? '',
      email: supplier?.email ?? '',
      dataSourceCode: supplier?.dataSourceCode ?? '',
      isPlaceholder: supplier?.isPlaceholder ?? false,
      changeReason: '',
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof SupplierForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const onSubmit = form.handleSubmit((v) => {
    const shared = {
      code: emptyToNull(v.code),
      name: v.name.trim(),
      contactName: emptyToNull(v.contactName),
      phone: emptyToNull(v.phone),
      email: emptyToNull(v.email),
      dataSourceCode: emptyToNull(v.dataSourceCode),
      isPlaceholder: v.isPlaceholder,
    };
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, supplierFormSchema.shape, form.setError);
      },
    };
    if (supplier === null) {
      create.mutate(shared, done);
      return;
    }
    update.mutate(
      {
        id: supplier.id,
        rowVersion: supplier.rowVersion,
        body: { ...shared, changeReason: emptyToNull(v.changeReason) },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={supplier === null ? t('masterData.supplier.create') : t('masterData.supplier.edit')}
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
          <SupplierFormFields form={form} fieldMessage={fieldMessage} codeDisabled={supplier !== null} />
          {supplier !== null && (
            <ReasonField
              id="md-sup-reason"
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
