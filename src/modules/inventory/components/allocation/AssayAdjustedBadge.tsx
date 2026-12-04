import { Badge } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import type { MaterialRequestLineView } from '../../api';

export function AssayAdjustedBadge({ line }: { readonly line: MaterialRequestLineView }) {
  const { t } = useTranslation();
  if (!line.isAssayAdjusted) return null;
  if (line.referenceAssayPct === null) {
    return <Badge variant="warning">{t('inventory.assay.referenceMissing')}</Badge>;
  }
  return <Badge variant="secondary">{t('inventory.assay.badge')}</Badge>;
}
