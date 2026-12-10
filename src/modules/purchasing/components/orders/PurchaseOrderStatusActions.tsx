import { useCodeLabel } from '../../../../shared/labels';
import {
  destinationStatus,
  StatusTimeline,
  TransitionActions,
  WorkflowPanel,
  type OverlayParts,
  type TransitionOverlayState,
} from '../../../workflow';
import { useTransitionOrder, type PurchaseOrderDetailView, type SignaturePayload } from '../../api';
import { PURCHASE_ORDER_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function PurchaseOrderStatusActions({
  order,
  onRecordChanged,
  overlay,
  parts = 'all',
}: {
  readonly order: PurchaseOrderDetailView;
  readonly onRecordChanged: () => void;
  readonly overlay?: TransitionOverlayState;
  readonly parts?: OverlayParts;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionOrder();
  const actions = (
    <TransitionActions
      overlay={overlay}
      parts={parts}
      integrity={order.integrity}
      transitions={order.allowedTransitions ?? []}
      labelFor={(tr) => label('transition', tr.code)}
      pending={transition.isPending}
      onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
        await transition.mutateAsync({
          id: order.id,
          rowVersion: order.rowVersion,
          body: {
            toStatus: destinationStatus(args.code),
            changeReason: args.reason === '' ? null : args.reason,
            signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
          },
        });
      }}
      onRecordChanged={onRecordChanged}
    />
  );
  if (parts === 'dialogs') return actions;
  return (
    <WorkflowPanel
      actions={actions}
      timeline={<StatusTimeline entityType={PURCHASE_ORDER_ENTITY} entityId={order.id} />}
    />
  );
}
