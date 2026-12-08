import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionExitRequest, type ExitRequestDetail, type SignaturePayload } from '../../api';
import { EXIT_REQUEST_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function ExitRequestStatusActions({
  request,
  onRecordChanged,
}: {
  readonly request: ExitRequestDetail;
  readonly onRecordChanged: () => void;
}) {
  const transition = useTransitionExitRequest();
  return (
    <WorkflowPanel
      actions={
        <TransitionActions
          integrity={request.integrity}
          transitions={request.allowedTransitions ?? []}
          labelFor={(tr) => tr.code}
          pending={transition.isPending}
          onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
            const toStatus = destinationStatus(args.code);
            const reason = args.reason === '' ? null : args.reason;
            await transition.mutateAsync({
              id: request.id,
              rowVersion: request.rowVersion,
              body: {
                toStatus,
                toStatusCode: toStatus,
                changeReason: reason,
                reason,
                signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
              },
            });
          }}
          onRecordChanged={onRecordChanged}
        />
      }
      timeline={<StatusTimeline entityType={EXIT_REQUEST_ENTITY} entityId={request.id} />}
    />
  );
}
