import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { DataSourceCode } from '../../../../shared/dataSource';
import { labelledFieldError, setValueValidateOpts } from '../../../../shared/form';
import { useCreateSpec } from '../../api';
import { applyFieldErrors } from '../../formErrors';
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
    values: { itemId: '' },
  });
  const itemId = useWatch({ control: form.control, name: 'itemId' });
  const fieldMessage = (name: keyof SpecForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    const itemId = parseIntegerText(v.itemId);
    if (itemId === null) return;
    create.mutate(
      {
        itemId,
        dataSourceCode: DataSourceCode.Manual,
        isPlaceholder: false,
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
          className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2"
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
              form.setValue('itemId', v, setValueValidateOpts(form.formState, 'itemId'));
            }}
            error={fieldMessage('itemId', t('masterData.spec.item'), 'select')}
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
