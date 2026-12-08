import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionOrder, type PurchaseOrderDetailView, type SignaturePayload } from '../../api';
import { PURCHASE_ORDER_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function PurchaseOrderStatusActions({
  order,
  onRecordChanged,
}: {
  readonly order: PurchaseOrderDetailView;
  readonly onRecordChanged: () => void;
}) {
  const transition = useTransitionOrder();
  return (
    <WorkflowPanel
      actions={
        <TransitionActions
          integrity={order.integrity}
          transitions={order.allowedTransitions ?? []}
          labelFor={(tr) => tr.code}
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
      }
      timeline={<StatusTimeline entityType={PURCHASE_ORDER_ENTITY} entityId={order.id} />}
    />
  );
}
