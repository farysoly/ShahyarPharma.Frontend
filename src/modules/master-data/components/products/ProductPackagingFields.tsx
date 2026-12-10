import { FormField, IntegerField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Input } from '@shahyar/ui';
import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { ProductForm } from './productFormSchema';

export function ProductPackagingFields({
  control,
  fieldMessage,
}: {
  readonly control: Control<ProductForm>;
  readonly fieldMessage: (
    name: keyof ProductForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Controller
        name="packagingTypeCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="md-prod-pack"
            label={t('masterData.product.packagingType')}
            typeCode="packagingTypes"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('packagingTypeCode', t('masterData.product.packagingType'), 'select')}
          />
        )}
      />
      <Controller
        name="categoryCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="md-prod-cat"
            label={t('masterData.product.category')}
            typeCode="productCategories"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('categoryCode', t('masterData.product.category'), 'select')}
          />
        )}
      />
      <Controller
        name="perPrimary"
        control={control}
        render={({ field }) => (
          <IntegerField
            id="md-prod-per-primary"
            label={t('masterData.product.perPrimary')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('perPrimary', t('masterData.product.perPrimary'))}
          />
        )}
      />
      <Controller
        name="primaryPerCarton"
        control={control}
        render={({ field }) => (
          <IntegerField
            id="md-prod-primary-carton"
            label={t('masterData.product.primaryPerCarton')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('primaryPerCarton', t('masterData.product.primaryPerCarton'))}
          />
        )}
      />
      <Controller
        name="cartonPerMaster"
        control={control}
        render={({ field }) => (
          <IntegerField
            id="md-prod-carton-master"
            label={t('masterData.product.cartonPerMaster')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('cartonPerMaster', t('masterData.product.cartonPerMaster'))}
          />
        )}
      />
      <Controller
        name="minShelfLifeForDispatchMonths"
        control={control}
        render={({ field }) => (
          <IntegerField
            id="md-prod-min-shelf"
            label={t('masterData.product.minShelfLifeForDispatchMonths')}
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage(
              'minShelfLifeForDispatchMonths',
              t('masterData.product.minShelfLifeForDispatchMonths'),
            )}
          />
        )}
      />
      <Controller
        name="batchCodeToken"
        control={control}
        render={({ field }) => (
          <FormField
            id="md-prod-token"
            label={t('masterData.product.batchCodeToken')}
            required
            hint={t('masterData.product.batchCodeTokenHint')}
            error={fieldMessage('batchCodeToken', t('masterData.product.batchCodeToken'))}
          >
            <Input
              {...field}
              id="md-prod-token"
              className="font-mono"
              dir="ltr"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
          </FormField>
        )}
      />
    </>
  );
}
