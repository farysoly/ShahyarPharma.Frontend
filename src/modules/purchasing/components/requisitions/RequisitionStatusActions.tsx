import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import {
  useTransitionRequisition,
  type PurchaseRequisitionDetailView,
  type SignaturePayload,
} from '../../api';
import { PURCHASE_REQUISITION_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function RequisitionStatusActions({
  requisition,
  onRecordChanged,
}: {
  readonly requisition: PurchaseRequisitionDetailView;
  readonly onRecordChanged: () => void;
}) {
  const transition = useTransitionRequisition();
  return (
    <WorkflowPanel
      actions={
        <TransitionActions
          integrity={requisition.integrity}
          transitions={requisition.allowedTransitions ?? []}
          labelFor={(tr) => tr.code}
          pending={transition.isPending}
          onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
            await transition.mutateAsync({
              id: requisition.id,
              rowVersion: requisition.rowVersion,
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
      timeline={<StatusTimeline entityType={PURCHASE_REQUISITION_ENTITY} entityId={requisition.id} />}
    />
  );
}
