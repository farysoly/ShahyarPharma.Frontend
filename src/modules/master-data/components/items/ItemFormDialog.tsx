import { useDialogFormReset } from '@shahyar/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormErrorAlert, ReasonField } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateItem, useUpdateItem, type ItemDetailView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull, optionalInteger } from '../../formText';
import { ItemFormMainFields } from './ItemFormMainFields';
import { ItemFormNumberFields } from './ItemFormNumberFields';
import { itemEditFormSchema, itemFormSchema, type ItemForm } from './itemFormSchema';

function toForm(item: ItemDetailView | null): ItemForm {
  return {
    code: item?.code ?? '',
    name: item?.name ?? '',
    itemTypeCode: item?.itemTypeCode ?? '',
    baseUnitId: item?.baseUnitId === null || item?.baseUnitId === undefined ? '' : String(item.baseUnitId),
    materialStateCode: item?.materialStateCode ?? '',
    storageConditionCode: item?.storageConditionCode ?? '',
    flags: item?.flags ?? [],
    shelfLifeMonths:
      item?.shelfLifeMonths === null || item?.shelfLifeMonths === undefined
        ? ''
        : String(item.shelfLifeMonths),
    retestMonths:
      item?.retestMonths === null || item?.retestMonths === undefined ? '' : String(item.retestMonths),
    leadTimeDays:
      item?.leadTimeDays === null || item?.leadTimeDays === undefined ? '' : String(item.leadTimeDays),
    safetyStock: item?.safetyStock ?? '',
    moq: item?.moq ?? '',
    dataSourceCode: item?.dataSourceCode ?? '',
    isPlaceholder: item?.isPlaceholder ?? false,
    changeReason: '',
  };
}

export function ItemFormDialog({
  open,
  onOpenChange,
  item,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly item: ItemDetailView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateItem();
  const update = useUpdateItem();
  const mutation = item === null ? create : update;
  const form = useForm<ItemForm>({
    resolver: zodResolver(item === null ? itemFormSchema : itemEditFormSchema),
    values: toForm(item),
  });
  useDialogFormReset(open, () => {
    form.reset(toForm(item));
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof ItemForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const onSubmit = form.handleSubmit((v) => {
    const flags = v.flags.length === 0 ? null : v.flags;
    const shared = {
      code: item === null ? null : emptyToNull(v.code),
      name: v.name.trim(),
      itemTypeCode: emptyToNull(v.itemTypeCode),
      baseUnitId: optionalInteger(v.baseUnitId),
      materialStateCode: emptyToNull(v.materialStateCode),
      storageConditionCode: emptyToNull(v.storageConditionCode),
      flags,
      shelfLifeMonths: optionalInteger(v.shelfLifeMonths),
      retestMonths: optionalInteger(v.retestMonths),
      leadTimeDays: optionalInteger(v.leadTimeDays),
      safetyStock: emptyToNull(v.safetyStock),
      moq: emptyToNull(v.moq),
      dataSourceCode: emptyToNull(v.dataSourceCode),
      isPlaceholder: v.isPlaceholder,
    };
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, itemFormSchema.shape, form.setError);
      },
    };
    if (item === null) {
      create.mutate(shared, done);
      return;
    }
    update.mutate(
      {
        id: item.id,
        rowVersion: item.rowVersion,
        body: { ...shared, changeReason: emptyToNull(v.changeReason) },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={item === null ? t('masterData.item.create') : t('masterData.item.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <ItemFormMainFields
            control={form.control}
            codeDisabled={item !== null}
            fieldMessage={fieldMessage}
          />
          <ItemFormNumberFields control={form.control} fieldMessage={fieldMessage} />
          {item !== null && (
            <ReasonField
              id="md-item-reason"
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
