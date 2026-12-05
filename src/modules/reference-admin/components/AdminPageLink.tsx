import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export function AdminPageLink({
  to,
  labelKey,
}: {
  readonly to: '/settings/number-series' | '/settings/lookups' | '/settings/unit-conversions';
  readonly labelKey: string;
}) {
  const { t } = useTranslation();
  return (
    <Link to={to} className="underline">
      {t(labelKey)}
    </Link>
  );
}
