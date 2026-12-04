import { FormField, IntegerField } from '@shahyar/form-fields';
import { LookupSelect } from '@shahyar/reference';
import { Input } from '@shahyar/ui';
import { Controller, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { CheckboxField } from '../CheckboxField';
import type { ProductForm } from './productFormSchema';

export function ProductPackagingFields({
  control,
  fieldMessage,
}: {
  readonly control: Control<ProductForm>;
  readonly fieldMessage: (name: keyof ProductForm) => string | undefined;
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
            error={fieldMessage('packagingTypeCode')}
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
            error={fieldMessage('categoryCode')}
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
            error={fieldMessage('perPrimary')}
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
            error={fieldMessage('primaryPerCarton')}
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
            error={fieldMessage('cartonPerMaster')}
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
            error={fieldMessage('minShelfLifeForDispatchMonths')}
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
            error={fieldMessage('batchCodeToken')}
          >
            <Input {...field} className="font-mono" dir="ltr" />
          </FormField>
        )}
      />
      <Controller
        name="dataSourceCode"
        control={control}
        render={({ field }) => (
          <LookupSelect
            id="md-prod-source"
            label={t('masterData.dataSource')}
            typeCode="dataSources"
            value={field.value}
            onChange={field.onChange}
            error={fieldMessage('dataSourceCode')}
          />
        )}
      />
      <Controller
        name="isPlaceholder"
        control={control}
        render={({ field }) => (
          <CheckboxField
            id="md-prod-placeholder"
            label={t('masterData.placeholder')}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </>
  );
}
