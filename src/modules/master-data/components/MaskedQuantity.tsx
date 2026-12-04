import { formatDecimal } from '@shahyar/lib';
import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

/** Displays BOM/formula quantity; when masked (D-20), shows label only — never the numeric value. */
export function MaskedQuantity({
  quantity,
  unitCode,
  masked,
}: {
  readonly quantity: string | null;
  readonly unitCode?: string | null;
  readonly masked: boolean;
}) {
  const { t } = useTranslation();
  if (masked) {
    return <Badge variant="secondary">{t('masterData.masked')}</Badge>;
  }
  if (quantity === null) {
    return <span>—</span>;
  }
  const amount = formatDecimal(quantity);
  if (unitCode !== null && unitCode !== undefined && unitCode !== '') {
    return (
      <span>
        {amount}{' '}
        <span dir="ltr" className="font-mono">
          {unitCode}
        </span>
      </span>
    );
  }
  return <span>{amount}</span>;
}
