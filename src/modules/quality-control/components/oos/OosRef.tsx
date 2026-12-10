import { Link } from '@tanstack/react-router';

import { toIdValue } from '../../../../shared/ids';
import { formatRefKind, useCodeLabel, type CodeLabelKind } from '../../../../shared/labels';
import type { OosView } from '../../api';

const PLANNED_BATCH_REF = 'Planning.PlannedBatch';

function oosRefCaption(oos: OosView, label: (kind: CodeLabelKind, code: string) => string): string {
  const lot = oos.lotId > 0 ? (oos.lotNumber?.trim() ?? '') : '';
  const number = lot !== '' ? lot : oos.refNumber;
  return formatRefKind(label('refKind', oos.refType), oos.refId, number);
}

/** Lot number for lot OOS; for a batch-level OOS (no lot) the batch reference (link optional). */
export function OosRef({ oos, asLink = false }: { readonly oos: OosView; readonly asLink?: boolean }) {
  const { label } = useCodeLabel();
  const text = oosRefCaption(oos, label);
  if (oos.refType === PLANNED_BATCH_REF && asLink && oos.lotId <= 0) {
    return (
      <Link
        to="/production/batches/$batchId"
        params={{ batchId: toIdValue(oos.refId) }}
        className="underline"
      >
        {text}
      </Link>
    );
  }
  return <span>{text}</span>;
}
