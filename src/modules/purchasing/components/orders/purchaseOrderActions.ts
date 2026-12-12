import { qtyCompare, qtySubtract } from '../../../../shared/qty';
import type { PurchaseOrderLineView } from '../../api';

export function purchaseOrderHasRemaining(lines: readonly PurchaseOrderLineView[]): boolean {
  return lines.some((line) => qtyCompare(qtySubtract(line.qty, line.receivedQty), '0') === 1);
}

/** Edit only in the initial status; GRN only after that, while remaining qty is positive. */
export function purchaseOrderSheetActions(args: {
  readonly status: { readonly isInitial: boolean; readonly isTerminal: boolean } | undefined;
  readonly remaining: boolean;
}): { readonly canEdit: boolean; readonly canCreateGrn: boolean } {
  if (args.status === undefined || args.status.isTerminal || !args.remaining) {
    return { canEdit: false, canCreateGrn: false };
  }
  return { canEdit: args.status.isInitial, canCreateGrn: !args.status.isInitial };
}
