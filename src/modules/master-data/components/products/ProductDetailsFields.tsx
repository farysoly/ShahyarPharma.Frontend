import { formatInteger } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import type { ProductDetailView } from '../../api';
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
  const { label } = useCodeLabel();
  const packaging = lookupText(product.packagingTypeCode, (code) => label('packaging', code));
  const category = lookupText(product.categoryCode, (code) => label('productCategory', code));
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
        <DetailProperty label={t('masterData.product.packagingType')} empty={packaging.empty}>
          {packaging.empty ? <EmptyValue /> : packaging.text}
        </DetailProperty>
        <DetailProperty label={t('masterData.product.perPrimary')} empty={perPrimary === null}>
          {perPrimary ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty label={t('masterData.product.primaryPerCarton')} empty={primaryPerCarton === null}>
          {primaryPerCarton ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty label={t('masterData.product.cartonPerMaster')} empty={cartonPerMaster === null}>
          {cartonPerMaster ?? <EmptyValue />}
        </DetailProperty>
      </DetailSection>
      <DetailSection title={t('masterData.product.section.identity')}>
        <DetailProperty label={t('masterData.product.category')} empty={category.empty}>
          {category.empty ? <EmptyValue /> : category.text}
        </DetailProperty>
        <DetailProperty
          label={t('masterData.product.minShelfLifeForDispatchMonths')}
          empty={minShelf === null}
        >
          {minShelf ?? <EmptyValue />}
        </DetailProperty>
        <DetailProperty label={t('masterData.product.batchCodeToken')} empty={token === null} wide>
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
