import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

/** Shows master-data record data source code (D-25: display code as-is, no lookup label hook). */
export function DataSourceBadge({ dataSourceCode }: { readonly dataSourceCode: string | null }) {
  const { t } = useTranslation();
  if (dataSourceCode === null || dataSourceCode === '') return null;
  return (
    <Badge variant="outline">
      <span className="sr-only">{t('masterData.dataSource')}</span>
      <span dir="ltr" className="font-mono">
        {dataSourceCode}
      </span>
    </Badge>
  );
}
