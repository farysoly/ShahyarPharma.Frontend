import { LookupSelect, useLookupLabels } from '@shahyar/reference';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import type { ForecastMatrixProductView } from '../../api';

export function ForecastMethodSelect({
  product,
  disabled,
  busy,
  failed,
  onChange,
}: {
  readonly product: ForecastMatrixProductView;
  readonly disabled: boolean;
  readonly busy: boolean;
  readonly failed: boolean;
  readonly onChange: (methodCode: string) => void;
}) {
  const { t } = useTranslation();
  const methodLabel = useLookupLabels('forecastMethods');
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const value = failed ? product.methodCode : (pendingCode ?? product.methodCode);
  if (disabled && !busy) {
    return <span className="text-sm">{methodLabel(value)}</span>;
  }
  return (
    <div className="[&_.grid]:gap-0 [&_label]:sr-only [&_select]:h-8 [&_select]:py-0 [&_select]:text-xs">
      <LookupSelect
        id={`pln-fc-method-${toIdValue(product.productId)}`}
        label={t('planning.method')}
        typeCode="forecastMethods"
        value={value}
        onChange={(code) => {
          if (code === '' || code === value) return;
          setPendingCode(code);
          onChange(code);
        }}
        disabled={busy}
      />
    </div>
  );
}
