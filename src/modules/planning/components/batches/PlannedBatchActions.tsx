import type { PlannedBatchListItemView } from '../../api';
import { PlannedBatchTransitionButtons } from './PlannedBatchTransitionButtons';

export function PlannedBatchActions({
  row,
  onRecordChanged,
}: {
  readonly row: PlannedBatchListItemView;
  readonly onRecordChanged: () => void;
}) {
  return (
    <PlannedBatchTransitionButtons
      id={row.id}
      rowVersion={row.rowVersion}
      integrity={row.integrity}
      transitions={row.allowedTransitions ?? []}
      transitionTargets={row.transitionTargets}
      onRecordChanged={onRecordChanged}
      size="default"
      productCode={row.productCode}
      productName={row.productName}
    />
  );
}
