import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { LookupSelect } from '@shahyar/reference';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateSpec } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { CheckboxField } from '../CheckboxField';
import { ItemPicker } from '../../../../shared/pickers';
import { specFormSchema, type SpecForm } from './specFormSchema';

export function SpecFormDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const create = useCreateSpec();
  const form = useForm<SpecForm>({
    resolver: zodResolver(specFormSchema),
    values: { itemId: '', dataSourceCode: '', isPlaceholder: false },
  });
  const itemId = useWatch({ control: form.control, name: 'itemId' });
  const dataSourceCode = useWatch({ control: form.control, name: 'dataSourceCode' });
  const isPlaceholder = useWatch({ control: form.control, name: 'isPlaceholder' });
  const fieldMessage = (name: keyof SpecForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const onSubmit = form.handleSubmit((v) => {
    const itemId = parseIntegerText(v.itemId);
    if (itemId === null) return;
    create.mutate(
      {
        itemId,
        dataSourceCode: emptyToNull(v.dataSourceCode),
        isPlaceholder: v.isPlaceholder,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
        onError: (error: unknown) => {
          applyFieldErrors(error, specFormSchema.shape, form.setError);
        },
      },
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('masterData.spec.create')} closeLabel={t('app.close')}>
        {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <ItemPicker
            id="md-spec-item"
            label={t('masterData.spec.item')}
            required
            value={itemId}
            onChange={(v) => {
              form.setValue('itemId', v, { shouldValidate: true });
            }}
            error={fieldMessage('itemId')}
          />
          <LookupSelect
            id="md-spec-source"
            label={t('masterData.dataSource')}
            typeCode="dataSources"
            value={dataSourceCode}
            onChange={(v) => {
              form.setValue('dataSourceCode', v, { shouldValidate: true });
            }}
            error={fieldMessage('dataSourceCode')}
          />
          <CheckboxField
            id="md-spec-placeholder"
            label={t('masterData.placeholder')}
            checked={isPlaceholder}
            onChange={(v) => {
              form.setValue('isPlaceholder', v);
            }}
          />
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
            <Button type="submit" disabled={create.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
