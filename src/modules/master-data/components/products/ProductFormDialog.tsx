import { formatInteger } from '@shahyar/lib';
import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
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
import { useUpdateProduct, type ProductDetailView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull, optionalInteger } from '../../formText';
import { ProductPackagingFields } from './ProductPackagingFields';
import { productEditFormSchema, productFormSchema, type ProductForm } from './productFormSchema';

function intText(value: number | null): string {
  return value === null ? '' : formatInteger(value);
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly product: ProductDetailView | null;
}) {
  const { t } = useTranslation();
  const update = useUpdateProduct();
  const form = useForm<ProductForm>({
    resolver: zodResolver(productEditFormSchema),
    values: {
      packagingTypeCode: product?.packagingTypeCode ?? '',
      perPrimary: intText(product?.perPrimary ?? null),
      primaryPerCarton: intText(product?.primaryPerCarton ?? null),
      cartonPerMaster: intText(product?.cartonPerMaster ?? null),
      minShelfLifeForDispatchMonths: intText(product?.minShelfLifeForDispatchMonths ?? null),
      batchCodeToken: product?.batchCodeToken ?? '',
      categoryCode: product?.categoryCode ?? '',
      changeReason: SYSTEM_AUDIT_REASON,
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof ProductForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    if (product === null) return;
    update.mutate(
      {
        id: product.itemId,
        rowVersion: product.rowVersion,
        body: {
          packagingTypeCode: emptyToNull(v.packagingTypeCode),
          perPrimary: optionalInteger(v.perPrimary),
          primaryPerCarton: optionalInteger(v.primaryPerCarton),
          cartonPerMaster: optionalInteger(v.cartonPerMaster),
          minShelfLifeForDispatchMonths: optionalInteger(v.minShelfLifeForDispatchMonths),
          batchCodeToken: emptyToNull(v.batchCodeToken),
          categoryCode: emptyToNull(v.categoryCode),
          dataSourceCode: DataSourceCode.Manual,
          isPlaceholder: false,
          changeReason: emptyToNull(v.changeReason),
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
        onError: (error: unknown) => {
          applyFieldErrors(error, productFormSchema.shape, form.setError);
        },
      },
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('masterData.product.edit')} closeLabel={t('app.close')}>
        {update.isError && <Alert variant="destructive">{problemMessage(update.error)}</Alert>}
        <form
          className={formGridClass}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <ProductPackagingFields control={form.control} fieldMessage={fieldMessage} />
          <ChangeReasonField
            id="md-prod-reason"
            value={changeReason}
            onChange={(v) => {
              form.setValue('changeReason', v, setValueValidateOpts(form.formState, 'changeReason'));
            }}
            error={fieldMessage('changeReason', t('shared.reason.label'))}
          />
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
            <Button type="submit" disabled={update.isPending || product === null}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
