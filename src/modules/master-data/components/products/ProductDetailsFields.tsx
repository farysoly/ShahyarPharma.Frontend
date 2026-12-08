import { formatInteger } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { useTranslation } from 'react-i18next';

import type { ProductDetailView } from '../../api';
import { PRODUCT_ENTITY } from '../../permissions';
import { DetailProperty, DetailSection, EmptyValue } from '../DetailProperties';

function lookupText(
  code: string | null,
  labelOf: (code: string) => string,
): { empty: boolean; text: string } {
  if (code === null || code.trim() === '') return { empty: true, text: '' };
  return { empty: false, text: labelOf(code) };
}

export function ProductDetailsFields({ product }: { readonly product: ProductDetailView }) {
  const { t } = useTranslation();
  const packagingLabel = useLookupLabels('packagingTypes');
  const categoryLabel = useLookupLabels('productCategories');
  const packaging = lookupText(product.packagingTypeCode, packagingLabel);
  const category = lookupText(product.categoryCode, categoryLabel);
  const perPrimary = product.perPrimary === null ? null : formatInteger(product.perPrimary);
  const primaryPerCarton = product.primaryPerCarton === null ? null : formatInteger(product.primaryPerCarton);
  const cartonPerMaster = product.cartonPerMaster === null ? null : formatInteger(product.cartonPerMaster);
  const minShelf =
    product.minShelfLifeForDispatchMonths === null
      ? null
      : formatInteger(product.minShelfLifeForDispatchMonths);
  const token =
    product.batchCodeToken === null || product.batchCodeToken.trim() === '' ? null : product.batchCodeToken;
  return (
    <div className="grid gap-5">
      <DetailSection title={t('masterData.product.packaging')}>
        <DetailProperty
          label={t('masterData.product.packagingType')}
          field="packagingTypeCode"
          entityType={PRODUCT_ENTITY}
          empty={packaging.empty}
        >
          {packaging.empty ? <EmptyValue /> : packaging.text}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.product.perPrimary')}
          field="perPrimary"
          entityType={PRODUCT_ENTITY}
          empty={perPrimary === null}
        >
          {perPrimary ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.product.primaryPerCarton')}
          field="primaryPerCarton"
          entityType={PRODUCT_ENTITY}
          empty={primaryPerCarton === null}
        >
          {primaryPerCarton ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.product.cartonPerMaster')}
          field="cartonPerMaster"
          entityType={PRODUCT_ENTITY}
          empty={cartonPerMaster === null}
        >
          {cartonPerMaster ?? <EmptyValue />}
        </DetailProperty>
      </DetailSection>
      <DetailSection title={t('masterData.product.section.identity')}>
        <DetailProperty
          label={t('masterData.product.category')}
          field="categoryCode"
          entityType={PRODUCT_ENTITY}
          empty={category.empty}
        >
          {category.empty ? <EmptyValue /> : category.text}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.product.minShelfLifeForDispatchMonths')}
          field="minShelfLifeForDispatchMonths"
          entityType={PRODUCT_ENTITY}
          empty={minShelf === null}
        >
          {minShelf ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.product.batchCodeToken')}
          field="batchCodeToken"
          entityType={PRODUCT_ENTITY}
          empty={token === null}
          wide
        >
          {token === null ? (
            <EmptyValue />
          ) : (
            <span dir="ltr" className="font-mono">
              {token}
            </span>
          )}
        </DetailProperty>
      </DetailSection>
    </div>
  );
}
