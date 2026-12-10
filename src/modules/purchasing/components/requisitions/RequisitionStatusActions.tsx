import { useCodeLabel } from '../../../../shared/labels';
import {
  destinationStatus,
  StatusTimeline,
  TransitionActions,
  WorkflowPanel,
  type OverlayParts,
  type TransitionOverlayState,
} from '../../../workflow';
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
  overlay,
  parts = 'all',
}: {
  readonly requisition: PurchaseRequisitionDetailView;
  readonly onRecordChanged: () => void;
  readonly overlay?: TransitionOverlayState;
  readonly parts?: OverlayParts;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionRequisition();
  const actions = (
    <TransitionActions
      overlay={overlay}
      parts={parts}
      integrity={requisition.integrity}
      transitions={requisition.allowedTransitions ?? []}
      labelFor={(tr) => label('transition', tr.code)}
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
  );
  if (parts === 'dialogs') return actions;
  return (
    <WorkflowPanel
      actions={actions}
      timeline={<StatusTimeline entityType={PURCHASE_REQUISITION_ENTITY} entityId={requisition.id} />}
    />
  );
}
