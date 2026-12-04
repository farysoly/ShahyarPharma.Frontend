import { ProvenanceHint } from '@shahyar/compliance';
import { formatInteger } from '@shahyar/lib';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { ProductDetailView } from '../../api';
import { PRODUCT_ENTITY } from '../../permissions';

function Row({
  label,
  field,
  children,
}: {
  readonly label: string;
  readonly field: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="flex flex-wrap items-center gap-2">
        {children}
        <ProvenanceHint entityType={PRODUCT_ENTITY} field={field} />
      </dd>
    </div>
  );
}

export function ProductDetailsFields({ product }: { readonly product: ProductDetailView }) {
  const { t } = useTranslation();
  const dash = '—';
  return (
    <dl className="grid gap-2 text-sm">
      <Row label={t('masterData.product.packagingType')} field="packagingTypeCode">
        <span dir="ltr" className="font-mono">
          {product.packagingTypeCode ?? dash}
        </span>
      </Row>
      <Row label={t('masterData.product.perPrimary')} field="perPrimary">
        {product.perPrimary === null ? dash : formatInteger(product.perPrimary)}
      </Row>
      <Row label={t('masterData.product.primaryPerCarton')} field="primaryPerCarton">
        {product.primaryPerCarton === null ? dash : formatInteger(product.primaryPerCarton)}
      </Row>
      <Row label={t('masterData.product.cartonPerMaster')} field="cartonPerMaster">
        {product.cartonPerMaster === null ? dash : formatInteger(product.cartonPerMaster)}
      </Row>
      <Row
        label={t('masterData.product.minShelfLifeForDispatchMonths')}
        field="minShelfLifeForDispatchMonths"
      >
        {product.minShelfLifeForDispatchMonths === null
          ? dash
          : formatInteger(product.minShelfLifeForDispatchMonths)}
      </Row>
      <Row label={t('masterData.product.batchCodeToken')} field="batchCodeToken">
        <span dir="ltr" className="font-mono">
          {product.batchCodeToken ?? dash}
        </span>
      </Row>
      <Row label={t('masterData.product.category')} field="categoryCode">
        <span dir="ltr" className="font-mono">
          {product.categoryCode ?? dash}
        </span>
      </Row>
    </dl>
  );
}
