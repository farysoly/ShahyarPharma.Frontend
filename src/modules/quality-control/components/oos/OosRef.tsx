import { formatInteger } from '@shahyar/lib';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { OosView } from '../../api';

const PLANNED_BATCH_REF = 'Planning.PlannedBatch';

/** Lot number for lot OOS; for a batch-level OOS (no lot) the batch reference (link optional). */
export function OosRef({ oos, asLink = false }: { readonly oos: OosView; readonly asLink?: boolean }) {
  const { t } = useTranslation();
  if (oos.lotId > 0) {
    return (
      <span dir="ltr" className="font-mono">
        {oos.lotNumber ?? formatInteger(oos.lotId)}
      </span>
    );
  }
  if (oos.refType === PLANNED_BATCH_REF) {
    const label = `${t('qc.oos.refBatch')} #${formatInteger(oos.refId)}`;
    return asLink ? (
      <Link
        to="/production/batches/$batchId"
        params={{ batchId: formatInteger(oos.refId) }}
        className="underline"
      >
        {label}
      </Link>
    ) : (
      <span>{label}</span>
    );
  }
  return (
    <span dir="ltr" className="font-mono">
      {oos.refType} #{formatInteger(oos.refId)}
    </span>
  );
}
