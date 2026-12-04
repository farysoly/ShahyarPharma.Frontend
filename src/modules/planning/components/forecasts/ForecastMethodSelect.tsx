import { formatInteger } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { useTranslation } from 'react-i18next';

import { useSetProductForecastMethod, type ForecastMatrixProductView } from '../../api';

export function ForecastMethodSelect({
  product,
  disabled,
}: {
  readonly product: ForecastMatrixProductView;
  readonly disabled: boolean;
}) {
  const { t } = useTranslation();
  const setMethod = useSetProductForecastMethod();
  if (disabled) {
    return (
      <span dir="ltr" className="font-mono">
        {product.methodCode}
      </span>
    );
  }
  return (
    <LookupSelect
      id={`pln-fc-method-${formatInteger(product.productId)}`}
      label={t('planning.method')}
      typeCode="forecastMethods"
      value={product.methodCode}
      onChange={(code) => {
        if (code === '' || code === product.methodCode) return;
        setMethod.mutate({ productId: product.productId, body: { methodCode: code } });
      }}
      disabled={setMethod.isPending}
    />
  );
}
